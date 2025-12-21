import useWalletBalance from "@/hooks/useWalletBalance"
import { useWalletStore } from "@/store/WalletStore"
import { type Token } from "@/types/wallet"
import {
  DeleteOutlined,
  SyncOutlined,
  TransactionOutlined
} from "@ant-design/icons"
import { Avatar, Button, Card, message, Result, Tag } from "antd"
import { useState } from "react"

import AddCurrencyModal from "./AddcurrencyModal"

const Addcurrencies = () => {
  const [coinVisible, setCoinkVisible] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()
  const { tokens, addToken, currentNetwork, removeToken } = useWalletStore()
  const { fetchTokenBalance } = useWalletBalance()
  const handlecoinVisible = () => {
    setCoinkVisible(!coinVisible)
  }

  const handleAddCoin = async (values) => {
    try {
      await addToken(values)
      messageApi.success("添加成功")
      handlecoinVisible()
    } catch (error) {
      messageApi.error("添加失败")
    }
  }

  const handleRefreshBalance = async (token: Token) => {
    try {
      await fetchTokenBalance(token)
      messageApi.success("刷新成功")
    } catch (error) {
      messageApi.error("刷新失败")
    }
  }

  const handleRemoveToken = (address: string) => {
    try {
      removeToken(address)
      messageApi.success("移除成功")
    } catch (error) {
      messageApi.error("移除失败")
    }
  }

  return (
    <>
      <AddCurrencyModal
        visible={coinVisible}
        handleAddCoin={handleAddCoin}
        handlecoinVisible={handlecoinVisible}
      />
      <div>
        {contextHolder}
        <div className="flex flex-row justify-between items-center">
          <p>代币管理</p>
          <div>
            <Button onClick={handlecoinVisible}>+添加代币</Button>
          </div>
        </div>
        {tokens.length === 0 ? (
          <Result
            icon={<TransactionOutlined />}
            className="border-gray-200 rounded-md border-solid border-1"
            title={
              <>
                <h4 className="text-lg font-medium mb-2">暂无代币</h4>
                <p className="text-muted-foreground mb-4 text-xs text-gray-500">
                  添加ERC-20、ERC-721或ERC-1155代币来管理您的资产
                </p>
              </>
            }
            extra={
              <Button onClick={handlecoinVisible} type="primary">
                + 添加第一个代币{" "}
              </Button>
            }
          />
        ) : (
          tokens.map((t) => {
            return (
              <Card key={t.tokenId} className="mb-2">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar
                        src={t.image}
                        style={{
                          backgroundColor: "gray",
                          verticalAlign: "middle"
                        }}
                        size="large">
                        icon
                      </Avatar>
                      <div className="space-y-1">
                        <span className="text-xs">{t.symbol}</span>
                        <br />
                        <span className="text-xs text-gray-400">{t.name}</span>
                      </div>
                    </div>
                    <div className="space-x-2 flex items-center justify-between">
                      <div>
                        {t.balance || "0"}
                        <br />
                        <span className="text-xs text-gray-400">{t.type}</span>
                      </div>
                      <Button
                        type="text"
                        onClick={() => handleRefreshBalance(t)}
                        icon={<SyncOutlined />}
                      />
                      <Button
                        onClick={() => handleRemoveToken(t.address)}
                        type="text"
                        icon={<DeleteOutlined />}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">{t.address}</p>
                </div>
              </Card>
            )
          })
        )}
      </div>
      <div className="text-muted-foreground text-xs text-gray-500">
        <p>• 支持 ERC-20、ERC-721 和 ERC-1155 标准</p>
        <p>• 请确保合约地址正确，在{currentNetwork.name}网络上有效</p>
        <p>• 添加代币前建议先使用"检测"功能自动获取信息</p>
      </div>
    </>
  )
}

export default Addcurrencies
