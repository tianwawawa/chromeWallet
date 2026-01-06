import {
  DEFAULT_NETWORKS,
  type Network,
  type Token,
  type WalletAccount,
  type WalletState
} from "@/types/wallet"
import * as bip39 from "bip39"
import { AES, enc, SHA256 } from "crypto-js"
import { HDNodeWallet, JsonRpcProvider, Wallet } from "ethers"
import { create } from "zustand"
import { persist } from "zustand/middleware"

interface WalletStore extends WalletState {
  createWallet: (
    password: string
  ) => Promise<{ mnemonic: string; account: WalletAccount }>
  importWallet: (mnemonic: string, password: string) => Promise<WalletAccount>
  importPrivateKey: (
    privateKey: string,
    password: string,
    name?: string
  ) => Promise<WalletAccount>
  unlockWallet: (password: string) => boolean
  lockWallet: () => void
  getProvider: () => JsonRpcProvider | null
  updateTokenBalance: (address: string, balance: string) => void
  updateAccountName: (address: string, name: string) => void
  createAccount: (name: string) => WalletAccount
  isValidPassword: (password: string) => boolean
  switchAccount: (address: string) => void
  addNetwork: (network: Network) => void
  switchNetwork: (id: string) => void
  addToken: (token: Token) => void
  removeToken: (address: string) => void
  connect: () => Promise<WalletAccount>
  signMessage: (message: string) => Promise<string>
  disconnect: () => void
}
const initialState: WalletState = {
  isLocked: true,
  isConnected: false,
  accounts: [],
  currentAccount: null,
  mnemonic: null,
  password: null,
  currentNetwork: DEFAULT_NETWORKS[0],
  networks: DEFAULT_NETWORKS,
  tokens: []
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      createWallet: async (password: string) => {
        // 生成助记词
        const mnemonic = bip39.generateMnemonic()
        // 生成种子
        /**
         * 返回的是 Node.js 特有的 Buffer 对象（本质是对字节的封装），
         * 而绝大多数 HD 钱包库（如 @noble/secp256k1、hdkey 等）的派生函数，
         * 只接收标准的 Uint8Array 作为输入（而非 Node.js 专属的 Buffer）——
         * 转成 Uint8Array 是为了让种子数据能被通用的加密算法库识别。
         * 为了让种子数据既能被加密算法识别，又能在前端 / 后端 / 移动端等所有环境中正常使用，避免环境适配的坑
         */
        const seedBuffer = await bip39.mnemonicToSeed(mnemonic)
        // 转成Uint8Array
        const seed = new Uint8Array(seedBuffer)
        console.log("seed", seed)
        // 生成钱包
        const hdNode = HDNodeWallet.fromSeed(seed)
        console.log("hdNode", hdNode)
        // 生成账户
        const wallet = hdNode.derivePath("m/44'/60'/0'/0/0")
        const account: WalletAccount = {
          address: wallet.address,
          privateKey: wallet.privateKey,
          name: "Account 1",
          index: 0
        }
        console.log("account", account)
        /**
          * 用户创建钱包 → 输入密码
              ↓
            1. 生成助记词 → AES 加密（密钥=用户密码）→ 密文存储
            2. 派生私钥 → AES 加密（密钥=用户密码）→ 密文存储
            3. 用户密码 → SHA256 哈希 → 哈希值存储
              ↓
            用户解锁钱包 → 输入密码
              ↓
            1. 输入密码 → SHA256 哈希 → 对比存储的哈希值（验证密码是否正确）
            2. 密码验证通过 → 用密码解密助记词/私钥（仅内存中解密，不落地）
            3. 解密后的私钥用于签名交易 → 交易完成后，内存中清除明文私钥/助记词
          */
        const encryptedMnemonic = AES.encrypt(mnemonic, password).toString()
        const encryptedPrivateKey = AES.encrypt(
          wallet.privateKey,
          password
        ).toString()
        const hash = SHA256(password).toString()
        set({
          isLocked: false,
          mnemonic: encryptedMnemonic,
          password: hash,
          currentAccount: account,
          accounts: [{ ...account, privateKey: encryptedPrivateKey }]
        })
        return { mnemonic, account }
      },
      importWallet: async (mnemonic: string, password: string) => {
        if (!bip39.validateMnemonic(mnemonic)) {
          throw new Error("Invalid mnemonic phrase")
        }
        const seedBuffer = await bip39.mnemonicToSeed(mnemonic)
        const seed = new Uint8Array(seedBuffer)
        const hdNode = HDNodeWallet.fromSeed(seed)
        const wallet = hdNode.derivePath("m/44'/60'/0'/0/0")
        const account: WalletAccount = {
          address: wallet.address,
          privateKey: wallet.privateKey,
          name: "Account 1",
          index: 0
        }

        // 导入明文私钥 → 加密 → 存储密文
        const encryptedMnemonic = AES.encrypt(mnemonic, password).toString()
        const encryptedPrivateKey = AES.encrypt(
          wallet.privateKey,
          password
        ).toString()

        set({
          isLocked: false,
          accounts: [{ ...account, privateKey: encryptedPrivateKey }],
          currentAccount: account,
          mnemonic: encryptedMnemonic,
          password: SHA256(password).toString()
        })

        return account
      },
      importPrivateKey: async (
        privateKey: string,
        password: string,
        name = "Imported Account"
      ) => {
        try {
          const wallet = new Wallet(privateKey)
          const existingAccounts = get().accounts

          const account: WalletAccount = {
            address: wallet.address,
            privateKey: wallet.privateKey,
            name,
            index: existingAccounts.length
          }

          const encryptedPrivateKey = AES.encrypt(
            wallet.privateKey,
            password
          ).toString()

          set((state) => ({
            accounts: [
              ...state.accounts,
              { ...account, privateKey: encryptedPrivateKey }
            ],
            currentAccount: account,
            password: state.password || SHA256(password).toString()
          }))

          return account
        } catch (error) {
          throw new Error("Invalid private key")
        }
      },
      unlockWallet: (password: string) => {
        const state = get()
        const hashedPassword = SHA256(password).toString()
        if (state.password === hashedPassword) {
          set({ isLocked: false })
          return true
        }
        return false
      },
      lockWallet: () => {
        set({ isLocked: true })
      },
      getProvider: () => {
        const state = get()
        const provider = new JsonRpcProvider(state.currentNetwork.rpcUrl)
        return provider
      },
      updateTokenBalance: (address: string, balance: string) => {
        set((state) => ({
          tokens: state.tokens.map((params) => {
            if (params.address === address) {
              return { ...params, balance }
            }
            return params
          })
        }))
      },
      updateAccountName: (address: string, name: string) => {
        set((state) => ({
          accounts: state.accounts.map((acc) => {
            if (acc.address === address) {
              return { ...acc, name }
            }
            return acc
          }),
          currentAccount:
            state.currentAccount.address === address
              ? { ...state.currentAccount, name }
              : state.currentAccount
        }))
      },
      // 导入私钥时，钱包没有助记词，也无法基于助记词生成新账户
      // 核心依赖是「助记词 + 衍生路径」
      createAccount: (name: string) => {
        const state = get()
        if (!state.mnemonic || !state.password) {
          throw new Error("No Wallet found")
        }
        const decrypedMnemonic = AES.decrypt(
          state.mnemonic,
          state.password
        ).toString(enc.Utf8)
        const seedBuffer = bip39.mnemonicToSeedSync(decrypedMnemonic)
        const seed = new Uint8Array(seedBuffer)
        const hdNode = HDNodeWallet.fromSeed(seed)
        const accountIndex = state.accounts.length
        const wallet = hdNode.derivePath(`m/44'/60'/0'/0/${accountIndex}`)
        const account: WalletAccount = {
          address: wallet.address,
          privateKey: wallet.privateKey,
          name: name || `Account ${accountIndex + 1}`,
          index: accountIndex
        }
        const encryptedPrivateKey = AES.encrypt(
          wallet.privateKey,
          state.password
        ).toString()
        set((state) => ({
          accounts: [
            ...state.accounts,
            { ...account, privateKey: encryptedPrivateKey }
          ],
          currentAccount: account
        }))
        return account
      },
      isValidPassword: (password: string) => {
        const state = get()
        const hashedPassword = SHA256(password).toString()
        return state.password === hashedPassword
      },
      switchAccount: (address: string) => {
        const state = get()
        const account = state.accounts.find((acc) => acc.address === address)
        if (account) {
          set({ currentAccount: account })
        }
      },
      addNetwork: (network: Network) => {
        set((state) => ({
          networks: [...state.networks, network]
        }))
      },
      switchNetwork: (id: string) => {
        const state = get()
        const network = state.networks.find((net) => net.id === id)
        if (network) {
          set({ currentNetwork: network })
        }
      },
      addToken: (token: Token) => {
        set((state) => ({
          tokens: [...state.tokens, token]
        }))
      },
      removeToken: (address: string) => {
        set((state) => ({
          tokens: state.tokens.filter((token) => token.address !== address)
        }))
      },
      connect: async (): Promise<WalletAccount> => {
        /**
         *  如果只从 get() 获取，这里获取的是 background 的内存状态
            而不是 popup 中用户解锁后的状态！
         */
        const state = await new Promise<WalletState | null>((resolve) => {
          chrome.storage.local.get("wallet-store", (result) => {
            console.log("钱包信息:", result["wallet-store"])
            resolve(result["wallet-store"]?.state || null)
          })
        })
        if (!state || !state.currentAccount) {
          throw new Error("请先在插件中导入账户")
        }
        console.log(state)
        console.log(state.currentAccount)

        const account = state.currentAccount as WalletAccount
        set({
          currentAccount: account,
          isConnected: true
        })

        return account
      },
      signMessage: async (message) => {
        const { state } = JSON.parse(localStorage.getItem("wallet-store"))
        console.log("钱包信息:", state)
        const account = state.currentAccount
        if (!account) {
          throw new Error("未连接钱包")
        }
        const bytes = AES.decrypt(account.privateKey, state.password)
        const privateKey = bytes.toString(enc.Utf8)

        const wallet = new Wallet(privateKey)
        return wallet.signMessage(message)
      },
      disconnect: () => {
        set({ currentAccount: null, isConnected: false })
      }
    }),
    {
      name: "wallet-store",
      storage: {
        getItem: async (name: string) => {
          const result = await chrome.storage.local.get(name)
          return result[name] || null
        },
        setItem: async (name: string, value: any) => {
          await chrome.storage.local.set({ [name]: value })
        },
        removeItem: async (name: string) => {
          await chrome.storage.local.remove(name)
        }
      },
      partialize: (state) => ({
        accounts: state.accounts,
        mnemonic: state.mnemonic,
        password: state.password,
        networks: state.networks,
        tokens: state.tokens,
        currentNetwork: state.currentNetwork,
        currentAccount: state.currentAccount,
        isConnected: state.isConnected,
        isLocked: state.isLocked
      })
    }
  )
)
