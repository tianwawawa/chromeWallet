export interface Network {
  id: string
  symbol: string
  name: string
  chainId: number
  rpcUrl: string
  blockExplorerUrl?: string
}

export interface Token {
  address: string
  symbol: string
  name: string
  decimals: number
  type: "ERC20" | "ERC721" | "ERC1155"
  balance?: string
  tokenId?: string
  image?: string
}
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
  currentNetwork: Network
  networks: Network[]
  tokens: Token[]
}

export const DEFAULT_NETWORKS: Network[] = [
  {
    id: "sepolia",
    name: "Ethereum Sepolia Testnet",
    rpcUrl: "https://sepolia.infura.io/v3/647e72a5bfbc415fba6b6e69e0b6670f",
    chainId: 11155111,
    symbol: "ETH",
    blockExplorerUrl: "https://sepolia.etherscan.io"
  },
  {
    id: "ethereum",
    name: "Ethereum Mainnet",
    rpcUrl: "https://eth-mainnet.g.alchemy.com/v2/Hqd_61uGu4Xbq16eZ2j5N",
    chainId: 1,
    symbol: "ETH",
    blockExplorerUrl: "https://etherscan.io"
  },
  {
    id: "polygon",
    name: "Polygon Mainnet",
    rpcUrl: "https://polygon-mainnet.g.alchemy.com/v2/Hqd_61uGu4Xbq16eZ2j5N",
    chainId: 137,
    symbol: "POL",
    blockExplorerUrl: "https://polygonscan.com"
  },
  {
    id: "polygon-amoy",
    name: "Polygon Amoy Testnet",
    rpcUrl: "https://polygon-amoy.g.alchemy.com/v2/Hqd_61uGu4Xbq16eZ2j5N",
    chainId: 80002,
    symbol: "POL",
    blockExplorerUrl: "https://www.oklink.com/amoy"
  }
]
