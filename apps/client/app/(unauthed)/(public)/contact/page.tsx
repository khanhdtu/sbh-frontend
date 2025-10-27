import { ContactForm } from "./_components/contact-form";
import { ContactInfoBlock } from "./_components/contact-info-block";

export default function ContactPage() {
  return (
    <div className="grid grid-cols-3 gap-6 px-6 py-12 md:gap-24 md:px-16 md:pt-20 md:pb-40">
      <ContactInfoBlock className="col-span-3 md:col-span-1" />
      <ContactForm className="col-span-3 md:col-span-2" />
    </div>
  );
}
