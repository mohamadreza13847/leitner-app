import { parseClozeText, createClozeQuestion } from "./cloze";
import { createClozeCards } from "./cloze";
const validText = "پایتخت ایران [[تهران]] است و پایتخت فرانسه [[پاریس]] است.";
const validResult = parseClozeText(validText);

console.log("تعداد جای خالی‌ها:", validResult?.length);
console.log("پاسخ جای خالی اول:", validResult?.[0].answer);
console.log("پاسخ جای خالی دوم:", validResult?.[1].answer);

console.log("متن بدون جای خالی:", parseClozeText("متن معمولی"));
console.log("جای خالی ناقص:", parseClozeText("پایتخت ایران [[تهران است."));
console.log("جای خالی خالی:", parseClozeText("پایتخت ایران [[   ]] است."));
const sampleText =
  "پایتخت ایران [[تهران]] است و پایتخت فرانسه [[پاریس]] است.";

const items = parseClozeText(sampleText);

if (items) {
  console.log("سؤال کارت اول:");
  console.log(createClozeQuestion(sampleText, items[0]));

  console.log("سؤال کارت دوم:");
  console.log(createClozeQuestion(sampleText, items[1]));
}
const cards = createClozeCards(
  "پایتخت ایران [[تهران]] است و پایتخت فرانسه [[پاریس]] است.",
  "test-collection"
);

console.log("تعداد کارت‌های ساخته‌شده:", cards?.length);
console.log("سؤال کارت اول:", cards?.[0].question);
console.log("پاسخ کارت اول:", cards?.[0].answer);
console.log("سؤال کارت دوم:", cards?.[1].question);

console.log(
  "شناسه گروه یکسان است:",
  cards?.[0].clozeGroupId === cards?.[1].clozeGroupId
);

console.log(
  "شناسه کارت‌ها متفاوت است:",
  cards?.[0].id !== cards?.[1].id
);