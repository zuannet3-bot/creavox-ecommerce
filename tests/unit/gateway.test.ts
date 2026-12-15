import { it, expect } from "vitest";
import { signature, verified } from "../../lib/gateway";
import { createHash, randomUUID } from "node:crypto";
const data = {
  order_id: "CV-test",
  transaction_id: "test",
  currency: "IDR",
  transaction_status: "settlement",
  gross_amount: "30000.00",
  status_code: "200",
};
it("memeriksa tanda tangan dan menolak data berubah", () => {
  const key = randomUUID();
  const input = {
    ...data,
    signature_key: createHash("sha512")
      .update("CV-test20030000.00" + key)
      .digest("hex"),
  };
  expect(signature(input, key)).toBe(true);
  expect(signature({ ...input, gross_amount: "5" }, key)).toBe(false);
});
it("memeriksa ID, mata uang, nominal dan status", () => {
  expect(verified(data, "CV-test", 30000)).toBe("paid");
  expect(() => verified(data, "CV-other", 30000)).toThrow();
  expect(() =>
    verified({ ...data, currency: "USD" }, "CV-test", 30000),
  ).toThrow();
  expect(() => verified(data, "CV-test", 2)).toThrow();
  expect(
    verified({ ...data, transaction_status: "capture" }, "CV-test", 30000),
  ).toBe("pending");
});
