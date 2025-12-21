import { useWalletStore } from "@/store/WalletStore"
import { Contract, isAddress } from "ethers"

const useCoinInfo = () => {
  const { getProvider } = useWalletStore()

  // 获取name symbol decimals
  async function checkInfo(address: string, type: string) {
    if (!address || !isAddress(address)) {
      throw new Error("请输入正确的地址")
    }
    try {
      const provider = getProvider()
      if (!provider) {
        throw new Error("无法连接到网络")
      }
      if (type === "ERC20") {
        const erc20Abi = [
          "function name() view returns (string)",
          "function symbol() view returns (string)",
          "function decimals() view returns (uint8)"
        ]
        const contract = new Contract(address, erc20Abi, provider)
        const [name, symbol, decimals] = await Promise.all([
          contract.name(),
          contract.symbol(),
          contract.decimals()
        ])
        return {
          name,
          symbol,
          decimals
        }
      } else if (type === "ERC721") {
        const erc721Abi = [
          "function name() view returns (string)",
          "function symbol() view returns (string)"
        ]
        const contract = new Contract(address, erc721Abi, provider)
        const [name, symbol] = await Promise.all([
          contract.name(),
          contract.symbol()
        ])
        return {
          name,
          symbol
        }
      }
    } catch (error) {
      throw new Error("无法获取代币信息，请手动填写")
    }
  }
  return {
    checkInfo
  }
}
export { useCoinInfo }
