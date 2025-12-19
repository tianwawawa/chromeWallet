export interface WalletAccount {
  address: string
  privateKey: string
  name: string
  index: number
}
export interface WalletState {
  isLocked: boolean
  isConnected: boolean
  accounts: WalletAccount[]
  currentAccount: WalletAccount | null
  mnemonic: string | null
  password: string | null
  //   currentNetwork: Network;
  //   networks: Network[];
  //   tokens: Token[];
}
