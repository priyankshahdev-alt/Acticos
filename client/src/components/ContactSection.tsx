import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { DIVISIONS } from '../data/divisions';
import {
  getDivisionLabel,
  validateInquiryForm,
  type InquiryDivision,
  type InquiryFormValues,
  type InquiryValidationErrors,
} from '../utils/inquiry';

interface ContactSectionProps {
  selectedDivision: InquiryDivision;
  onChangeDivision: (division: InquiryDivision) => void;
}

const CONTACT = {
  phone: '+91 99303 44130',
  phoneHref: 'tel:+919930344130',
  email: 'sales@acticosinfotech.com',
  emailHref: 'mailto:sales@acticosinfotech.com',
  whatsapp: 'https://wa.me/919930344130',
};

const OFFICES = [
  {
    title: 'Corporate Headquarters',
    lines: [
      'Gokuldas Khimji Bunglow, 1st Floor, Opp Lata Hotel,',
      'Jethava Nagar, Kandivali West, Mumbai – 400067, Maharashtra, India',
    ],
  },
  {
    title: 'Regional Office',
    lines: [
      '1708, One World, S.V. Road, Near N.M. High School,',
      'Malad West, Mumbai – 400064, Maharashtra, India',
    ],
  },
  {
    title: 'Operations & Administration',
    lines: [
      '410, Sanjar Enclave, Opp PVR Milap Theatre,',
      'Kandivali West, Mumbai – 400067, Maharashtra, India',
    ],
  },
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA]';

const INPUT_CLASS =
  'w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm text-[#0A0A0A] placeholder:text-neutral-400 transition-colors focus:border-[#C8FF63] focus:outline-none focus:ring-2 focus:ring-[#C8FF63]';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 004.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm0 18.15h-.01a8.2 8.2 0 01-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.22 8.22 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.84-.86 2.04 0 1.2.88 2.36 1 2.52.12.17 1.72 2.63 4.17 3.69.58.25 1.04.4 1.39.51.59.19 1.12.16 1.55.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.22-.17-.47-.29z" />
    </svg>
  );
}

export function ContactSection({
  selectedDivision,
  onChangeDivision,
}: ContactSectionProps) {
  const [formValues, setFormValues] = useState<InquiryFormValues>({
    name: '',
    email: '',
    phone: '',
    division: selectedDivision,
    message: '',
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submittedSummary, setSubmittedSummary] = useState<InquiryFormValues | null>(null);

  useEffect(() => {
    setFormValues((prev) => ({ ...prev, division: selectedDivision }));
  }, [selectedDivision]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateInquiryForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmittedSummary({ ...formValues });
  };

  const handleReset = () => {
    setSubmittedSummary(null);
    setFormValues({
      name: '',
      email: '',
      phone: '',
      division: selectedDivision,
      message: '',
    });
    setErrors({});
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-neutral-200/80 bg-[#FAFAFA] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          <div>
            <p className="mb-5 inline-flex items-center rounded-full bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C8FF63]">
              Reach us directly
            </p>
            <h2
              id="contact-heading"
              className="block w-fit max-w-full bg-[#C8FF63] px-3 py-2 text-3xl font-bold leading-[1.15] tracking-tight text-[#0A0A0A] sm:px-3.5 sm:py-2.5 sm:text-[2.15rem]"
            >
              Acticos International Pvt Ltd
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-600">
              Direct response from our group leadership and division teams. Tell us what you are
              building, sourcing or planning.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  Call
                </p>
                <a
                  href={CONTACT.phoneHref}
                  className={`mt-2 inline-block rounded text-[15px] font-semibold text-[#0A0A0A] transition-colors hover:text-[#C8FF63] sm:text-base ${FOCUS_RING}`}
                >
                  {CONTACT.phone}
                </a>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  Email
                </p>
                <a
                  href={CONTACT.emailHref}
                  className={`mt-2 inline-block break-words rounded text-[15px] font-semibold text-[#0A0A0A] transition-colors hover:text-[#C8FF63] sm:text-base ${FOCUS_RING}`}
                >
                  {CONTACT.email}
                </a>
              </div>
            </div>

            <a
              href={CONTACT.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-3 text-sm font-medium text-[#0A0A0A] transition-colors hover:border-[#C8FF63] hover:bg-[#C8FF63]/15 ${FOCUS_RING}`}
            >
              <WhatsAppIcon className="h-4 w-4 text-[#C8FF63]" />
              Chat on WhatsApp
            </a>

            <div className="mt-8 border-t border-neutral-200 pt-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                Office
              </p>
              <div className="mt-5 space-y-5">
                {OFFICES.map((office) => (
                  <div key={office.title}>
                    <p className="text-sm font-semibold text-[#0A0A0A]">{office.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-500">
                      {office.lines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="rounded-[20px] border border-neutral-200 bg-white p-6 shadow-[0_24px_80px_-40px_rgba(10,10,10,0.22)] sm:p-8">
              {submittedSummary ? (
                <div role="status" className="py-2">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#C8FF63] text-[#0A0A0A]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-2xl font-bold tracking-tight text-[#0A0A0A]">
                    Brief received
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
                    Thank you, <span className="font-medium text-[#0A0A0A]">{submittedSummary.name}</span>.
                    Your brief for{' '}
                    <span className="font-medium text-[#0A0A0A]">
                      {getDivisionLabel(submittedSummary.division)}
                    </span>{' '}
                    has been logged. We will respond to{' '}
                    <span className="font-medium text-[#0A0A0A]">{submittedSummary.email}</span>.
                  </p>

                  <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
                    <p className="mb-1 font-medium text-[#0A0A0A]">Project summary</p>
                    <p className="line-clamp-3">{submittedSummary.message}</p>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className={`mt-6 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0A0A0A] transition-colors hover:bg-neutral-100 ${FOCUS_RING}`}
                  >
                    Send another brief
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <p className="inline-flex items-center rounded-full bg-[#0A0A0A] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C8FF63]">
                    Project brief
                  </p>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#0A0A0A] sm:text-3xl">
                    Send a Project Brief
                  </h3>
                  <p className="mt-2 text-sm text-neutral-500">
                    Direct response from our leadership and engineering team.
                  </p>

                  <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="mb-2 block text-xs font-medium text-neutral-700"
                      >
                        Full Name <span className="text-[#C8FF63]">*</span>
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        required
                        value={formValues.name}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, name: e.target.value }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Rohan Kulkarni"
                        aria-invalid={Boolean(errors.name)}
                        className={INPUT_CLASS}
                      />
                      {errors.name && (
                        <p role="alert" className="mt-1.5 text-xs text-red-600">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="mb-2 block text-xs font-medium text-neutral-700"
                      >
                        Work Email <span className="text-[#C8FF63]">*</span>
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        required
                        value={formValues.email}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="rohan@company.com"
                        aria-invalid={Boolean(errors.email)}
                        className={INPUT_CLASS}
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1.5 text-xs text-red-600">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-phone"
                        className="mb-2 block text-xs font-medium text-neutral-700"
                      >
                        Phone Number <span className="text-neutral-400">(Optional)</span>
                      </label>
                      <input
                        id="inquiry-phone"
                        type="tel"
                        value={formValues.phone}
                        onChange={(e) => {
                          setFormValues((prev) => ({ ...prev, phone: e.target.value }));
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="+91 98200 00000"
                        aria-invalid={Boolean(errors.phone)}
                        className={INPUT_CLASS}
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1.5 text-xs text-red-600">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-division"
                        className="mb-2 block text-xs font-medium text-neutral-700"
                      >
                        Primary Focus
                      </label>
                      <div className="relative">
                        <select
                          id="inquiry-division"
                          value={formValues.division}
                          onChange={(e) => {
                            const next = e.target.value as InquiryDivision;
                            onChangeDivision(next);
                            setFormValues((prev) => ({ ...prev, division: next }));
                          }}
                          className={`${INPUT_CLASS} appearance-none pr-10`}
                        >
                          <option value="group">Group Partnerships</option>
                          <option value="sports-events">Sports &amp; Events</option>
                          <option value="infotech">Infotech</option>
                          <option value="international">International</option>
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="inquiry-message"
                      className="mb-2 block text-xs font-medium text-neutral-700"
                    >
                      Project Summary <span className="text-[#C8FF63]">*</span>
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={5}
                      required
                      value={formValues.message}
                      onChange={(e) => {
                        setFormValues((prev) => ({ ...prev, message: e.target.value }));
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="Share your goals, target launch window, or communication volume..."
                      aria-invalid={Boolean(errors.message)}
                      className={`${INPUT_CLASS} resize-y`}
                    />
                    {errors.message && (
                      <p role="alert" className="mt-1.5 text-xs text-red-600">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className={`mt-6 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#C8FF63] px-6 py-3 text-sm font-semibold text-[#0A0A0A] transition-all duration-150 hover:brightness-95 active:scale-[0.99] ${FOCUS_RING}`}
                  >
                    <span>Send Project Brief</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <p className="mt-4 text-center text-xs text-neutral-500">
                    Your details are used only to respond to this enquiry.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
