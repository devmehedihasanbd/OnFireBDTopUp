import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "শর্তাবলি — On Fire",
  description:
    "On Fire (onfirebdtopup.com) ব্যবহারের শর্তাবলি — সেবা, UID, পেমেন্ট, ডেলিভারি ও ওয়ালেটের নিয়ম।",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-black text-slate-900">শর্তাবলি</h1>
      <p className="mt-1 text-sm text-slate-500">
        On Fire (onfirebdtopup.com) ব্যবহারের আগে নিচের শর্তগুলো পড়ে নিন।
      </p>

      <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
        <section>
          <h2 className="font-bold text-slate-900">১. সেবা</h2>
          <p className="mt-1">
            On Fire Free Fire গেমের ডায়মন্ড, Weekly ও Monthly মেম্বারশিপ এবং
            Level Up Pass-এর মতো ডিজিটাল পণ্য বিক্রি করে। পণ্য সরাসরি আপনার
            Free Fire UID-তে পাঠানো হয় — গেম অ্যাকাউন্টের পাসওয়ার্ড কখনো
            প্রয়োজন হয় না এবং আমরা কখনো তা চাইবো না।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">২. সঠিক UID</h2>
          <p className="mt-1">
            অর্ডারের সময় সঠিক Free Fire UID দেওয়ার দায়িত্ব আপনার। ভুল UID-তে
            ডায়মন্ড পাঠানো হলে তা ফেরত বা অন্য অ্যাকাউন্টে সরানো যায় না।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৩. পেমেন্ট</h2>
          <p className="mt-1">
            পেমেন্ট করতে হয় bKash, Nagad অথবা Rocket-এ, সাইটে দেখানো নম্বরে।
            পেমেন্টের পর সঠিক ট্রানজাকশন আইডি জমা দিতে হবে। ভুল বা মিথ্যা
            ট্রানজাকশন আইডি দিলে অর্ডার বাতিল হতে পারে।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৪. ডেলিভারি সময়</h2>
          <p className="mt-1">
            পেমেন্ট যাচাই শেষে সাধারণত ১–১০ মিনিটের মধ্যে ডেলিভারি সম্পন্ন
            হয়। যান্ত্রিক ত্রুটি বা যাচাইয়ে বিলম্ব হলে সময় কিছুটা বেশি
            লাগতে পারে, তবে তা ২৪ ঘণ্টার বেশি নয়। স্ট্যাটাস{" "}
            <a href="/track" className="font-bold text-brand-500 hover:underline">
              ট্র্যাক পাতায়
            </a>{" "}
            দেখা যায়।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৫. অ্যাকাউন্টের নিরাপত্তা</h2>
          <p className="mt-1">
            আপনার অ্যাকাউন্টের পাসওয়ার্ড কাউকে দেবেন না। সন্দেহজনক কোনো
            মেসেজে সাড়া দেওয়ার আগে যোগাযোগ পাতায় দেওয়া অফিসিয়াল মাধ্যমেই
            যাচাই করুন।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৬. ওয়ালেট</h2>
          <p className="mt-1">
            অ্যাড ফান্ডের মাধ্যমে ওয়ালেটে যোগ করা টাকা দিয়ে সাইটের যেকোনো
            পণ্য অর্ডার করা যায়, তবে ওয়ালেটের টাকা উত্তোলন (ক্যাশ-আউট) করা
            যায় না। কোনো অর্ডারে সমস্যার কারণে রিফান্ড দেওয়া হলে তা আপনার
            ওয়ালেটেই যোগ করা হবে।
          </p>
        </section>
        <section>
          <h2 className="font-bold text-slate-900">৭. পরিবর্তন</h2>
          <p className="mt-1">
            প্যাকের দাম ও এই শর্তাবলি যেকোনো সময় পরিবর্তন হতে পারে। পরিবর্তন
            হলে এই পাতাতেই আপডেট করা হবে।
          </p>
        </section>
      </div>
    </div>
  );
}
