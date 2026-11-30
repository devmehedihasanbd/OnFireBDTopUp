import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "রিটার্ন ও রিফান্ড নীতি — On Fire",
  description:
    "ডিজিটাল পণ্যের ক্ষেত্রে On Fire-এর রিফান্ডের নিয়ম — ডেলিভারি না হলে, ভুল UID হলে ও রিফান্ড কোথায় যাবে।",
};

export default function RefundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">রিটার্ন ও রিফান্ড নীতি</h1>
      <p className="mt-1 text-sm text-slate-500">
        ডিজিটাল পণ্যের ক্ষেত্রে রিফান্ডের নিয়ম নিচে দেওয়া হলো।
      </p>

      <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
        <section>
          <h2 className="font-bold text-slate-900">১. ডেলিভারির পর রিফান্ড নয়</h2>
          <p className="mt-1">
            ডায়মন্ড বা মেম্বারশিপ আপনার UID-তে পাঠানোর পর তা ফেরত নেওয়া যায়
            না, তাই ডেলিভারি সম্পন্ন হওয়া অর্ডারে রিফান্ড দেওয়া হয় না।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">২. ডেলিভারি না হলে</h2>
          <p className="mt-1">
            পেমেন্ট যাচাই হওয়ার পরও ২৪ ঘণ্টার মধ্যে ডেলিভারি না হলে সাপোর্টে
            যোগাযোগ করুন। যাচাইয়ে দেখা গেলে পেমেন্ট সত্যিই হয়েছে কিন্তু
            ডেলিভারি হয়নি, তাহলে পুনরায় ডেলিভারি অথবা রিফান্ডের ব্যবস্থা করা
            হবে।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৩. ভুল UID</h2>
          <p className="mt-1">
            ভুল UID দেওয়ার কারণে ডায়মন্ড অন্য অ্যাকাউন্টে গেলে তার জন্য
            রিফান্ড দেওয়া হয় না। অর্ডারের আগে UID ভালো করে মিলিয়ে নিন।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৪. ভুল পেমেন্ট</h2>
          <p className="mt-1">
            ভুল নম্বরে বা ভুল পরিমাণে টাকা পাঠালে ট্রানজাকশন আইডিসহ সাপোর্টে
            জানান — যাচাই সাপেক্ষে সমাধানের চেষ্টা করা হবে।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৫. কীভাবে রিফান্ড চাইবেন</h2>
          <p className="mt-1">
            অর্ডার নম্বর ও পেমেন্টের ট্রানজাকশন আইডিসহ যোগাযোগ পাতায় দেওয়া
            মাধ্যমে মেসেজ করুন। প্রতিটি অনুরোধ আলাদাভাবে যাচাই করা হয়।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৬. রিফান্ড কোথায় যাবে</h2>
          <p className="mt-1">
            রিফান্ড অনুমোদিত হলে টাকা আপনার ওয়েবসাইট ওয়ালেটে যোগ করা হবে —
            সেই টাকা দিয়ে সাইটের যেকোনো পণ্য অর্ডার করা যাবে, তবে তা উত্তোলন
            করা যাবে না।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৭. বিক্রয়োত্তর সেবা</h2>
          <p className="mt-1">
            পণ্য বিক্রয়ের পর পণ্য সম্পর্কে তথ্য ও ব্যবহারবিধিসহ যতটুকু
            সম্ভব সেবা দেওয়া হয়। তবে নিয়মবহির্ভূত কোনো সেবা বিক্রয়ের পর
            দেওয়া হয় না।
          </p>
        </section>
      </div>
    </div>
  );
}
