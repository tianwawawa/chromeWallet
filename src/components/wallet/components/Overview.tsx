import useWalletBalance from "@/hooks/useWalletBalance"
import { useWalletStore } from "@/store/WalletStore"
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  SendOutlined
} from "@ant-design/icons"
import { Button, Card, Typography } from "antd"
import { useState } from "react"

const Overview = ({ onChange }) => {
  const [balanceVisible, setBalanceVisible] = useState(false)
  const { currentAccount, currentNetwork, lockWallet, tokens } =
    useWalletStore()
  const { ethBalance, refreshBalances } = useWalletBalance()

  return (
    <>
      <Card className="shadow-md">
        <div className="flex flex-row justify-between">
          <p>当前账户</p>
          <p>{currentNetwork.name}</p>
        </div>
        <h2>{currentAccount.name}</h2>
        <Typography.Paragraph
          ellipsis={{
            rows: 1
          }}
          copyable>
          {currentAccount.address}
        </Typography.Paragraph>
      </Card>
      <Card className="mt-2">
        <div className="flex flex-row justify-between items-center">
          <p className="space-x-2">
            <span>钱包余额</span>
            {balanceVisible ? (
              <EyeTwoTone onClick={() => setBalanceVisible(false)} />
            ) : (
              <EyeInvisibleOutlined onClick={() => setBalanceVisible(true)} />
            )}
          </p>

          <Button type="text" onClick={refreshBalances}>
            刷新
          </Button>
        </div>
        <p className="text-xl font-bold">
          {balanceVisible
            ? `${parseFloat(ethBalance).toFixed(4)} ${currentNetwork.symbol}`
            : "••••••"}
        </p>
      </Card>
      <div className="flex flex-row justify-between mt-1">
        <Button
          className="w-[45%]"
          onClick={() => {
            onChange("send")
          }}
          icon={<SendOutlined className="-rotate-45 pb-1" />}>
          转账
        </Button>
        <Button
          onClick={() => {
            onChange("tokens")
          }}
          className="w-[45%]">
          +&nbsp;&nbsp;&nbsp;添加代币
        </Button>
      </div>
    </>
  )
}
export default Overview
