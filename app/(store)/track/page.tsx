import { TrackForm } from "@/components/track-form";

export const metadata = { title: "تتبّع أوردر — متجر لقطة" };

export default function TrackPage() {
  return (
    <div className="shell page">
      <div className="pagehead">
        <h1>تتبّع أوردر</h1>
      </div>
      <TrackForm />
    </div>
  );
}
