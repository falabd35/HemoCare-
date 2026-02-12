import MobileLayout from "@/components/layout/MobileLayout";
import PageHeader from "@/components/layout/PageHeader";
import { Syringe, RefreshCw } from "lucide-react";

export default function FactorInfoPage() {
  return (
    <MobileLayout showNav={true}>
      <PageHeader title="معلومات الفاكتور" subtitle="الأنواع والجرعات المناسبة حسب نوع الهيموفيليا" />
      <div className="px-4 py-6 space-y-4">
        {/* Patient Info Summary */}
        <div className="bg-secondary rounded-xl p-5 space-y-2 text-center text-sm">
          <div><span className="text-muted-foreground">نوع الهيموفيليا</span><p className="font-bold">A هيموفيليا</p></div>
          <div><span className="text-muted-foreground">شدة المرض</span><p className="font-bold">متوسطة</p></div>
          <div><span className="text-muted-foreground">الفاكتور المناسب للحالة</span><p className="font-bold">VIII فاكتور</p></div>
        </div>

        {/* Factor VIII */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">فاكتور VIII (Octocog alfa)</h3>
            <Syringe size={18} className="text-accent" />
          </div>
          <div className="space-y-2 text-sm text-center">
            <div><span className="text-muted-foreground">(IU) التركيز / الجرعة</span><p>250 IU / 500 IU / 1000 IU</p></div>
            <div><span className="text-muted-foreground">طريقة الاستخدام (مختصر)</span><p>حقن وريدي بطيء على مدى 5-10 دقائق، حسب توجيهات الطبيب.</p></div>
          </div>
        </div>

        {/* Factor IX */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">فاكتور IX (Nonacog alfa)</h3>
            <RefreshCw size={18} className="text-accent" />
          </div>
          <div className="space-y-2 text-sm text-center">
            <div><span className="text-muted-foreground">(IU) التركيز / الجرعة</span><p>500 IU / 1000 IU / 2000 IU</p></div>
            <div><span className="text-muted-foreground">طريقة الاستخدام (مختصر)</span><p>حقن وريدي بطيء، عادة على مدى 10 دقائق.</p></div>
          </div>
        </div>

        {/* Factor VIIa */}
        <div className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center gap-2 justify-end mb-3">
            <h3 className="text-base font-bold">فاكتور VIIa (Eptacog alfa)</h3>
            <RefreshCw size={18} className="text-accent" />
          </div>
          <div className="space-y-2 text-sm text-center">
            <div><span className="text-muted-foreground">(IU) التركيز / الجرعة</span><p>1mg / 2mg / 5mg</p></div>
            <div><span className="text-muted-foreground">طريقة الاستخدام (مختصر)</span><p>حقن وريدي سريع، يستخدم لعلاج النزيف الحاد عند الحاجة.</p></div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-secondary rounded-xl p-5 space-y-4 text-sm">
          <h3 className="text-base font-bold text-center">معلومات إضافية</h3>
          <div>
            <h4 className="font-semibold text-center">طريقة الحفظ</h4>
            <p className="text-muted-foreground text-center">يحفظ في الثلاجة بين 2-8 درجة مئوية، لا يجمد، ويجب حمايته من الضوء المباشر. تأكد من إغلاق العبوة بإحكام بعد كل استخدام.</p>
          </div>
          <div>
            <h4 className="font-semibold text-center">مدة الفعالية</h4>
            <p className="text-muted-foreground text-center">سنتان من تاريخ التصنيع عند الحفظ الصحيح. يجب التحقق من تاريخ انتهاء الصلاحية قبل الاستخدام وعدم استخدامه بعد هذا التاريخ.</p>
          </div>
          <div>
            <h4 className="font-semibold text-center">تحذيرات مهمة</h4>
            <p className="text-muted-foreground text-center">يجب استشارة الطبيب أو الصيدلي قبل تعديل الجرعة أو عند ملاحظة أي آثار جانبية. لا تشارك الدواء مع الآخرين.</p>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
