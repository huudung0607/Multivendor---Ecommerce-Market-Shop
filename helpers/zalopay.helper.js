const crypto = require("crypto");
const moment = require("moment");

// .env co the ghi endpoint day du (.../v2/create), bo phan cuoi de dung chung cho create va query
const getEndpoint = () => process.env.ZALOPAY_ENDPOINT.replace(/\/(create|query)$/, "");

// Ky HMAC SHA256 theo tai lieu ZaloPay
const hmac = (key, data) => {
  return crypto.createHmac("sha256", key).update(data).digest("hex");
}

// Tao don thanh toan tren ZaloPay Sandbox, tra ve du lieu ZaloPay (co order_url)
module.exports.createOrder = async({ userId, amount, description, redirectUrl }) => {
  const order = {
    app_id: process.env.ZALOPAY_APP_ID,
    // ZaloPay yeu cau ngay theo gio Viet Nam
    app_trans_id: `${moment().utcOffset("+07:00").format("YYMMDD")}_${Date.now()}`,
    app_user: String(userId),
    app_time: Date.now(),
    amount: amount,
    item: "[]",
    embed_data: JSON.stringify({ redirecturl: redirectUrl }),
    description: description,
  };

  const data = [
    order.app_id,
    order.app_trans_id,
    order.app_user,
    order.amount,
    order.app_time,
    order.embed_data,
    order.item,
  ].join("|");
  order.mac = hmac(process.env.ZALOPAY_KEY1, data);

  const response = await fetch(`${getEndpoint()}/create`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(order),
  });
  const result = await response.json();

  return { appTransId: order.app_trans_id, ...result };
}

// Hoi ZaloPay xem don da thanh toan chua (return_code == 1 la thanh cong)
module.exports.queryOrder = async(appTransId) => {
  const data = `${process.env.ZALOPAY_APP_ID}|${appTransId}|${process.env.ZALOPAY_KEY1}`;

  const response = await fetch(`${getEndpoint()}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      app_id: process.env.ZALOPAY_APP_ID,
      app_trans_id: appTransId,
      mac: hmac(process.env.ZALOPAY_KEY1, data),
    }),
  });
  return await response.json();
}
