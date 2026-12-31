// Test bao quanh src/pricing.js: ghi lại hành vi đang có trước khi dọn, kể cả chỗ lạ (ghi lại, chưa sửa).
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

test('bao quanh: giặt sấy (wash_dry) cơ bản, tối thiểu 3 kg và làm tròn 0,5 kg', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.5 }), 53000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 3.5 }), 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ');

  assert.equal(calculatePrice({ service: 'wash_dry', kg: 2 }), 45000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 2 }), 'Giặt sấy 3 kg x 15.000đ = 45.000đ');

  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.1 }), 53000);
});

test('bao quanh: giặt ủi (wash_iron) tối thiểu 3 kg, làm tròn 0,5 kg, gấp +50%, thành viên > 5 kg', () => {
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 2 }), 75000);
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 3.2 }), 88000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 3.2 }), 'Giặt ủi 3,5 kg x 25.000đ = 88.000đ');

  assert.equal(calculatePrice({ service: 'wash_iron', kg: 6, member: true, rush: true }), 203000);
  assert.equal(
    invoiceLine({ service: 'wash_iron', kg: 6, member: true, rush: true }),
    'Giặt ủi 6 kg x 25.000đ, thành viên -10%, gấp +50% = 203.000đ'
  );
});

test('bao quanh: ủi (iron) tối thiểu 2 kg và gấp +30% (khác các dịch vụ khác)', () => {
  assert.equal(calculatePrice({ service: 'iron', kg: 1.5 }), 24000);
  assert.equal(calculatePrice({ service: 'iron', kg: 1.5, rush: true }), 31000);
  assert.equal(invoiceLine({ service: 'iron', kg: 1.5, rush: true }), 'Ủi 2 kg x 12.000đ, gấp +30% = 31.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 6, member: true }), 65000);
  assert.equal(invoiceLine({ service: 'iron', kg: 6, member: true }), 'Ủi 6 kg x 12.000đ, thành viên -10% = 65.000đ');
});

test('bao quanh: giặt khô (dry_clean) tính theo món, thành viên > 5 món và gấp +50%', () => {
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 2 }), 120000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 2 }), 'Giặt khô 2 món x 60.000đ = 120.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 6, member: true, rush: true }), 486000);
  assert.equal(
    invoiceLine({ service: 'dry_clean', item_count: 6, member: true, rush: true }),
    'Giặt khô 6 món x 60.000đ, thành viên -10%, gấp +50% = 486.000đ'
  );

  assert.equal(calculatePrice({ service: 'dry_clean' }), 0);
});

test('bao quanh: thành viên đúng 5 kg hoặc 5 món không được giảm 10% (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5, member: true }), 75000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5, member: true }), 'Giặt sấy 5 kg x 15.000đ = 75.000đ');
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 5, member: true }), 300000);

  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5.5, member: true }), 74000);
  assert.equal(
    invoiceLine({ service: 'wash_dry', kg: 5.5, member: true }),
    'Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ'
  );
});

test('bao quanh: dịch vụ không rõ trả về -1 và thông báo (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'unknown', kg: 3 }), -1);
  assert.equal(invoiceLine({ service: 'unknown', kg: 3 }), 'Dịch vụ không rõ: unknown');
});
