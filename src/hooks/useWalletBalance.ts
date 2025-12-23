import { type Token } from "@/types/wallet"
import { Contract, formatEther, formatUnits } from "ethers"
import { useEffect, useState } from "react"

import { useWalletStore } from "../store/WalletStore"

const useWalletBalance = () => {
  const [ethBalance, setEthBalance] = useState<string | null>("0")
  const {
    currentAccount,
    currentNetwork,
    getProvider,
    tokens,
    updateTokenBalance
  } = useWalletStore()

  // 获取账户ETH余额
  const fetchEthBalance = async () => {
    // 判断当前是否存在账户 或者存在网络
    if (!currentAccount || !currentNetwork) return
    const provider = getProvider()
    if (!provider) return
    const balance = await provider.getBalance(currentAccount.address)
    setEthBalance(formatEther(balance))
  }

  // 获取代币余额
  const fetchTokenBalance = async (token: Token) => {
    // 判断当前是否存在账户 或者存在网络
    if (!currentAccount || !currentNetwork) return
    try {
      const provider = getProvider()
      if (!provider) return
      if (token.type === "ERC20") {
        const erc20Abi = [
          "function balanceOf(address owner) view returns (uint256)",
          "function decimals() view returns (uint8)"
        ]
        const contract = new Contract(token.address, erc20Abi, provider)
        const balance = await contract.balanceOf(currentAccount.address)
        const formattedBalance = formatUnits(balance, token.decimals)
        updateTokenBalance(token.address, formattedBalance)
      } else if (token.type == "ERC721") {
        const erc721Abi = [
          "function balanceOf(address owner) view returns (uint256)",
          "function tokenOfOwnerByIndex(address owner, uint256 index) view returns (uint256 tokenId)"
        ]
        const contract = new Contract(token.address, erc721Abi, provider)
        const balance = await contract.balanceOf(currentAccount.address)
        updateTokenBalance(token.address, balance)
      }
    } catch (error) {
      console.error(`Failed to fetch ${token.symbol} balance:`, error)
    }
  }

  //获取所有代币余额
  const fetchAllTokenBalance = async () => {
    if (!tokens.length) return
    try {
      await Promise.all(tokens.map((t) => fetchTokenBalance(t)))
    } catch (error) {
      console.error("Failed to fetch token balances:", error)
    }
  }

  const refreshBalances = async () => {
    await Promise.all([fetchEthBalance(), fetchAllTokenBalance()])
  }

  //监听账户变化
  useEffect(() => {
    if (currentAccount) {
      refreshBalances()
    }
  }, [currentAccount, currentNetwork])

  return {
    ethBalance,
    fetchEthBalance,
    refreshBalances,
    fetchTokenBalance
  }
}

export default useWalletBalance
