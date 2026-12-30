// Bấm thử màn `Lịch của tôi`, chạy bằng Playwright. Cổng 5591: bản trước khi sửa, 5592: bản sau khi sửa.
// Cần CSDL mới: dữ liệu mẫu có hai lịch của Nam, đều `Đã đặt`.
async (page) => {
  const stage = page.url().includes(':5591') ? 'truoc' : 'sau';
  const dir = 'D:/AI Driven/Ss13/ex07/app/evidence';
  const log = [];
  const cards = async () => {
    const all = await page.locator('article.card').all();
    return Promise.all(all.map(async (card) => {
      const text = async (selector) => (await card.locator(selector).allTextContents()).join(', ');
      return `${await text('h2')} [${await text('.status-badge')}] nút: ${(await text('button')) || 'không có'}`;
    }));
  };
  const note = async (step) => {
    await page.waitForTimeout(300);
    const seen = await cards();
    log.push(`${step}\n    ${seen.length ? seen.join('\n    ') : '(không có thẻ nào)'}`);
  };
  const shot = (name) => page.screenshot({path: `${dir}/${stage}-${name}.png`});
  const filter = page.getByLabel('Lọc theo trạng thái');
  const open = async () => {
    await page.reload();
    await page.getByRole('button', {name: 'Lịch của tôi'}).click();
    await page.locator('article.card').first().waitFor();
  };
  const api = () => page.evaluate(async () => (await (await fetch('/api/bookings?owner=Nam')).json()).map((b) => `${b.id}:${b.status}`).join(', '));

  await open();
  await note('1. Mở màn, lọc Tất cả');
  for (const [value, label] of [['booked', 'Đã đặt'], ['cancelled', 'Đã hủy']]) {
    await filter.selectOption(value);
    await note(`2. Lọc ${label}`);
  }

  await filter.selectOption('booked');
  await page.locator('article.card', {hasText: 'Họp nhóm tuần'}).getByRole('button', {name: 'Hủy lịch'}).click();
  await page.getByRole('button', {name: 'Xác nhận hủy'}).click();
  await note('3. Đang lọc Đã đặt, hủy "Họp nhóm tuần", chưa tải lại trang');
  await shot('1-loc-da-dat-ngay-sau-khi-huy');
  log.push(`    Trong CSDL: ${await api()}`);
  await filter.selectOption('cancelled');
  await note('4. Chuyển sang lọc Đã hủy');

  await open();
  await page.locator('article.card', {hasText: 'Demo cho khách'}).getByRole('button', {name: 'Hủy lịch'}).click();
  await page.getByRole('button', {name: 'Xác nhận hủy'}).click();
  await note('5. Đang lọc Tất cả, hủy "Demo cho khách", chưa tải lại trang');
  await shot('2-loc-tat-ca-ngay-sau-khi-huy');

  await open();
  await note('6. Tải lại trang, lọc Tất cả');
  await shot('3-the-da-huy');
  const remove = page.getByRole('button', {name: 'Xóa', exact: true});
  log.push(`7. Số nút Xóa: ${await remove.count()}`);
  if (await remove.count()) {
    await remove.first().click();
    await note('   Bấm Xóa một lần (không hỏi xác nhận)');
  }
  log.push(`    Trong CSDL: ${await api()}`);
  return log.join('\n');
}
