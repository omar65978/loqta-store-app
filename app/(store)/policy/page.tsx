import { formatEGP, formatEGPWithUnit, storeConfig } from "@/lib/config";

export const metadata = { title: "الشحن والإرجاع — متجر لقطة" };

export default function PolicyPage() {
  const [near, far] = storeConfig.shipping.zones;
  return (
    <div className="shell page">
      <div className="prose">
        <h1>الشحن والإرجاع</h1>

        <h2>الشحن</h2>
        <p style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
          {storeConfig.shipping.deliveryNote}
        </p>
        <table>
          <thead>
            <tr>
              <th>المنطقة</th>
              <th>سعر الشحن</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{storeConfig.pickup.label}</td>
              <td>مجاناً</td>
            </tr>
            <tr>
              <td>{near.label}</td>
              <td>{formatEGPWithUnit(near.cost)}</td>
            </tr>
            <tr>
              <td>{far.label}</td>
              <td>{formatEGPWithUnit(far.cost)}</td>
            </tr>
          </tbody>
        </table>
        <p style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 10 }}>
          سعر الشحن بيظهر تلقائي في صفحة إتمام الأوردر حسب المحافظة، وبيتضاف
          على إجمالي المنتجات قبل التأكيد.
        </p>

        <p style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 10 }}>
          {storeConfig.fulfillment.note}
          {storeConfig.fulfillment.carrierName
            ? ` شركة الشحن اللي بنتعامل معاها: ${storeConfig.fulfillment.carrierName}.`
            : ""}
        </p>

        <h2>الدفع</h2>
        <ul>
          <li>{storeConfig.payment.label} فقط — بتدفع للمندوب وقت الاستلام.</li>
          <li>مفيش أي دفع أونلاين ومفيش رسوم مخفية.</li>
          <li>
            كل أوردر بيتسجل بحالة «جديد» لحد ما نتأكد منه بالتليفون أو واتساب.
          </li>
        </ul>

        <h2>{storeConfig.returns.title}</h2>
        <p style={{ fontSize: 14.5, color: "var(--ink-soft)" }}>
          {storeConfig.returns.intro}
        </p>
        {storeConfig.returns.sections.map((section) => (
          <div key={section.heading}>
            <h3 style={{ fontSize: 15, marginBlock: "16px 6px" }}>
              {section.heading}
            </h3>
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}

        <h2>للتواصل</h2>
        <p style={{ fontSize: 14.5 }}>
          واتساب/تليفون:{" "}
          <a href={`tel:+${storeConfig.whatsapp.number}`}>
            <b className="num">{storeConfig.whatsapp.display}</b>
          </a>
        </p>
      </div>
    </div>
  );
}
