import Walletdashboard from "@/components/wallet/WalletDashboard"
import { WalletSetup } from "@/components/wallet/WalletSetup"
import WalletUnlock from "@/components/wallet/WalletUnlock"
import { useWalletStore } from "@/store/WalletStore"

export default function Index() {
  const { accounts, isLocked } = useWalletStore()
  console.log("Index", accounts, isLocked)
  if (accounts.length === 0) {
    return <WalletSetup />
  }
  if (isLocked) {
    return <WalletUnlock />
  }
  return <Walletdashboard />
}
