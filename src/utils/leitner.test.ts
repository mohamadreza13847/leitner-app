
import {
  getNextBox,
  getNextReviewAt,
  isCardDue,
} from "./leitner";

// بررسی نتیجه تست
function test(
  name: string,
  actual: unknown,
  expected: unknown
): void {
  if (actual === expected) {
    console.log(`PASS: ${name}`);
  } else {
    console.error(
      `FAIL: ${name} | Expected: ${expected}, Actual: ${actual}`
    );
  }
}

// تست انتقال بین جعبه‌ها
test("Box 1 + correct", getNextBox(1, true), 2);
test("Box 2 + correct", getNextBox(2, true), 3);
test("Box 3 + correct", getNextBox(3, true), 4);
test("Box 4 + correct", getNextBox(4, true), 5);
test("Box 5 + correct", getNextBox(5, true), 5);

test("Box 1 + incorrect", getNextBox(1, false), 1);
test("Box 2 + incorrect", getNextBox(2, false), 1);
test("Box 3 + incorrect", getNextBox(3, false), 1);
test("Box 4 + incorrect", getNextBox(4, false), 1);
test("Box 5 + incorrect", getNextBox(5, false), 1);

// تست زمان مرور
const now = 1000000;
const day = 24 * 60 * 60 * 1000;
const minute = 60 * 1000;

// حالت عادی: فاصله‌ها بر حسب روز
test("Box 1 normal mode", getNextReviewAt(1, false, now), now + day);
test("Box 2 normal mode", getNextReviewAt(2, false, now), now + 2 * day);
test("Box 3 normal mode", getNextReviewAt(3, false, now), now + 4 * day);
test("Box 4 normal mode", getNextReviewAt(4, false, now), now + 8 * day);
test("Box 5 normal mode", getNextReviewAt(5, false, now), now + 16 * day);

// حالت آزمایشی: فاصله‌ها بر حسب دقیقه
test("Box 1 test mode", getNextReviewAt(1, true, now), now + minute);
test("Box 2 test mode", getNextReviewAt(2, true, now), now + 2 * minute);
test("Box 3 test mode", getNextReviewAt(3, true, now), now + 4 * minute);
test("Box 4 test mode", getNextReviewAt(4, true, now), now + 8 * minute);
test("Box 5 test mode", getNextReviewAt(5, true, now), now + 16 * minute);

// تست زمان سررسید کارت
test("Card is due", isCardDue(now - 1000, now), true);
test("Card is not due", isCardDue(now + 1000, now), false);
test("Card due exactly now", isCardDue(now, now), true);
