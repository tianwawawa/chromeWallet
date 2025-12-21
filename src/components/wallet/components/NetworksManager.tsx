import { useWalletStore } from "@/store/WalletStore"
import { CheckCircleOutlined, WifiOutlined } from "@ant-design/icons"
import { Button, Card, message, Tag } from "antd"
import { useState } from "react"

import AddNetModal from "./AddNetModal"

const NetworksManager = () => {
  const [newNetworkVisible, setNewNetworkVisible] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()
  const { networks, addNetwork, switchNetwork, currentNetwork } =
    useWalletStore()

  const handleNetworkVisible = () => {
    setNewNetworkVisible(!newNetworkVisible)
  }

  const handleAddNetwork = async (values) => {
    try {
      await addNetwork(values)
      messageApi.success("添加成功")
      handleNetworkVisible()
    } catch (error) {
      messageApi.error("添加失败")
    }
  }

  return (
    <>
      <AddNetModal
        visible={newNetworkVisible}
        handleAddNetwork={handleAddNetwork}
        handleNetworkVisible={handleNetworkVisible}
      />
      <div>
        {contextHolder}
        <div className="flex flex-row justify-between items-center">
          <p>网络管理</p>
          <div>
            <Button onClick={handleNetworkVisible}>+添加网络</Button>
          </div>
        </div>
        {networks.map((net) => {
          return (
            <Card
              hoverable
              onClick={() => {
                switchNetwork(net.id)
              }}
              key={net.id}
              className="mb-2">
              <div>
                <div className="flex items-center justify-between">
                  <div className="space-x-2 flex items-center">
                    {net.id === currentNetwork.id ? (
                      <Tag color={"success"} icon={<CheckCircleOutlined />} />
                    ) : (
                      <Tag icon={<CheckCircleOutlined />} />
                    )}
                    <p>
                      {net.name}
                      <br />
                      <span className="text-gray-400 text-xs">
                        {net.chainId} {net.symbol}
                      </span>
                    </p>
                  </div>
                  <div>
                    {net.id === currentNetwork.id && (
                      <div className="space-x-2">
                        <WifiOutlined className="color-[#52c41a]" />
                        <span>已连接</span>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-gray-400 text-xs">{net.rpcUrl}</p>
              </div>
            </Card>
          )
        })}
      </div>
    </>
  )
}

export default NetworksManager
