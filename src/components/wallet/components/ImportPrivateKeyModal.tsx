import { Form, Input, Modal } from "antd"

type FieldType = {
  privateKey: string
  name?: string
  password: string
}
const ImportPrivateKeyModal = ({
  visible,
  handlePrivateKeyVisible,
  handleImportPrivateKey
}) => {
  const [form] = Form.useForm()

  const handleOk = () => {
    form.validateFields().then((values) => {
      handleImportPrivateKey(values)
    })
  }

  const handleCancel = () => {
    handlePrivateKeyVisible()
  }

  return (
    <>
      <Modal
        title="导入私钥"
        destroyOnHidden
        closable={{ "aria-label": "Custom Close Button" }}
        open={visible}
        onOk={handleOk}
        okText="导入"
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
            rules={[{ required: true, message: "请输入私钥" }]}
            label="私钥"
            name="privateKey">
            <Input placeholder="请输入私钥" />
          </Form.Item>
          <Form.Item<FieldType> label="账户名称 (可选)" name="name">
            <Input placeholder="请输入账户名称" />
          </Form.Item>

          <Form.Item<FieldType>
            label="密码"
            name="password"
            rules={[{ required: true, message: "请输入密码!" }]}>
            <Input.Password placeholder="输入钱包密码" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default ImportPrivateKeyModal
