import { WarningOutlined } from "@ant-design/icons"
import { Descriptions, Form, Input, message, Modal } from "antd"
import { useState } from "react"

type FieldType = {
  password: string
}
const ConfirmTransactionModal = ({
  visible,
  values: { from, to, amount, gasPrice, gasLimit, currentNetwork, symbol },
  handleConfirmVisible,
  handleConfirm
}) => {
  const [form] = Form.useForm()
  const [confirmLoading, setConfirmLoading] = useState(false)

  const handleOk = () => {
    form.validateFields().then(async (values) => {
      handleConfirm(values)
    })
  }

  const handleCancel = () => {
    handleConfirmVisible()
  }

  const estimateGasFee = () => {
    const gasLimit1 = parseInt(gasLimit || "21000")
    const gasPrice1 = parseFloat(gasPrice || "20")
    return ((gasLimit1 * gasPrice1) / 1e9).toFixed(6)
  }

  return (
    <>
      <Modal
        title={
          <div className="space-x-2">
            <WarningOutlined className="text-yellow-500" />
            <span>确认交易</span>
          </div>
        }
        destroyOnHidden
        closable={{ "aria-label": "Custom Close Button" }}
        open={visible}
        onOk={handleOk}
        confirmLoading={confirmLoading}
        okText="确认"
        cancelText="取消"
        onCancel={handleCancel}>
        <>
          <Descriptions column={1}>
            <Descriptions.Item label="从">{from}</Descriptions.Item>
            <Descriptions.Item label="到">{to}</Descriptions.Item>
            <Descriptions.Item label="金额">
              {amount}
              {symbol}
            </Descriptions.Item>
            <Descriptions.Item label="手续费">
              {estimateGasFee()} {currentNetwork.symbol}
            </Descriptions.Item>
          </Descriptions>
          <Form
            name="newAccount"
            form={form}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 16 }}
            style={{ maxWidth: 600 }}
            autoComplete="off">
            <Form.Item<FieldType>
              label="密码"
              name="password"
              rules={[{ required: true, message: "请输入密码" }]}>
              <Input.Password placeholder="输入钱包密码" />
            </Form.Item>
          </Form>
        </>
      </Modal>
    </>
  )
}

export default ConfirmTransactionModal
