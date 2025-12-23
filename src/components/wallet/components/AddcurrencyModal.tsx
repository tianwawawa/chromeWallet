import { useCoinInfo } from "@/hooks/useCoinInfo"
import { type Token } from "@/types/wallet"
import { Button, Form, Input, InputNumber, message, Modal, Select } from "antd"

const AddCurrencyModal = ({ visible, handlecoinVisible, handleAddCoin }) => {
  const [form] = Form.useForm()
  const { checkInfo } = useCoinInfo()
  const [messageApi, contextHolder] = message.useMessage()
  const chooseType = Form.useWatch("type", form)
  console.log("chooseType", chooseType)
  const handleOk = () => {
    form.validateFields().then((values) => {
      handleAddCoin(values)
    })
  }

  const handleCancel = () => {
    handlecoinVisible()
  }

  const detectTokenInfo = async () => {
    const f = form.getFieldsValue()
    try {
      const result = await checkInfo(f.address, f.type)
      form.setFieldsValue({
        ...f,
        ...result
      })
    } catch (error) {
      messageApi.error(error.message || "检测失败")
    }
  }

  return (
    <>
      {contextHolder}
      <Modal
        title="添加自定义代币"
        destroyOnHidden
        closable={{ "aria-label": "Custom Close Button" }}
        className="h-[200px] top-0"
        open={visible}
        onOk={handleOk}
        okText="添加"
        cancelText="取消"
        onCancel={handleCancel}>
        <Form
          name="addCurrency"
          form={form}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 16 }}
          style={{ maxWidth: 600 }}
          initialValues={{ remember: true }}
          autoComplete="off">
          <Form.Item<Token>
            name="type"
            label="代币类型"
            rules={[{ required: true }]}>
            <Select
              allowClear
              placeholder="请选择代币类型"
              options={[
                { label: "ERC-20 代币", value: "ERC20" },
                { label: "ERC-721 NFT", value: "ERC721" },
                { label: "ERC-1155", value: "ERC1155" }
              ]}
            />
          </Form.Item>

          <Form.Item<Token>
            rules={[{ required: true, message: "请输入合约地址" }]}
            label="合约地址"
            name="address">
            <Input
              placeholder="0x..."
              suffix={
                <Button type="text" onClick={detectTokenInfo}>
                  检测
                </Button>
              }
            />
          </Form.Item>

          <Form.Item<Token>
            rules={[{ required: true, message: "请输入代币符号" }]}
            label="代币符号"
            name="symbol">
            <Input placeholder="USDT" />
          </Form.Item>

          <Form.Item<Token>
            rules={[{ required: true, message: "请输入代币名称" }]}
            label="代币名称"
            name="name">
            <Input placeholder="Tether USD" />
          </Form.Item>

          {chooseType === "ERC20" && (
            <Form.Item<Token>
              rules={[{ required: true, message: "请输入小数位数" }]}
              label="小数位数"
              name="decimals">
              <InputNumber placeholder="18" />
            </Form.Item>
          )}

          {chooseType === "ERC721" && (
            <Form.Item<Token> label="Token ID (可选)" name="tokenId">
              <Input placeholder="1" />
            </Form.Item>
          )}

          <Form.Item<Token> label="图标URL (可选)" name="image">
            <Input placeholder="https://..." />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default AddCurrencyModal
