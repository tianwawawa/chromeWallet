import { Form, Input, Modal } from "antd"

type FieldType = {
  name?: string
  password: string
}
const NewAccountModal = ({
  visible,
  handleAccountVisible,
  handleCreateAccount
}) => {
  const [form] = Form.useForm()

  const handleOk = () => {
    form.validateFields().then((values) => {
      handleCreateAccount(values)
    })
  }

  const handleCancel = () => {
    handleAccountVisible()
  }

  return (
    <>
      <Modal
        title="创建新账户"
        destroyOnHidden
        closable={{ "aria-label": "Custom Close Button" }}
        open={visible}
        onOk={handleOk}
        okText="创建"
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

export default NewAccountModal
