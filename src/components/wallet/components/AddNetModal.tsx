import { Form, Input, InputNumber, Modal } from "antd"

type FieldType = {
  name: string
  rpcUrl: string
  chainId: number
  symbol: string
  blockExplorerUrl?: string
}
const AddNetModal = ({ visible, handleNetworkVisible, handleAddNetwork }) => {
  const [form] = Form.useForm()

  const handleOk = () => {
    form.validateFields().then((values) => {
      handleAddNetwork(values)
    })
  }

  const handleCancel = () => {
    handleNetworkVisible()
  }

  return (
    <>
      <Modal
        title="添加自定义网络"
        destroyOnHidden
        closable={{ "aria-label": "Custom Close Button" }}
        className="h-[200px] top-0"
        open={visible}
        onOk={handleOk}
        okText="添加"
        cancelText="取消"
        onCancel={handleCancel}>
        <Form
          name="newAccount"
          form={form}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          initialValues={{ remember: true }}
          autoComplete="off">
          <Form.Item<FieldType>
            rules={[{ required: true, message: "请输入网络名称" }]}
            label="网络名称"
            name="name">
            <Input placeholder="如: Polygon Mainnet" />
          </Form.Item>

          <Form.Item<FieldType>
            rules={[{ required: true, message: "请输入rpcUrl" }]}
            label="rpcUrl"
            name="rpcUrl">
            <Input placeholder="如: https://polygon-rpc.com" />
          </Form.Item>

          <Form.Item<FieldType>
            rules={[{ required: true, message: "请输入链ID" }]}
            label="链ID"
            name="chainId">
            <InputNumber placeholder="如:137" />
          </Form.Item>

          <Form.Item<FieldType>
            rules={[{ required: true, message: "请输入货币符号" }]}
            label="货币符号"
            name="symbol">
            <Input placeholder="如: MATIC" />
          </Form.Item>

          <Form.Item<FieldType>
            label="区块浏览器URL (可选)"
            name="blockExplorerUrl">
            <Input placeholder="如: https://polygonscan.com" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default AddNetModal
