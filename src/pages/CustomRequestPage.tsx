import React, { useState } from 'react';
import { ArrowRight, Upload, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { validateIndianPhone, validateIndianPincode } from '../utils/india';
import { SafeImage } from '../components/SafeImage';

const GARMENT_TYPES = [
  'Bespoke Dress Shirt',
  'Bandhgala / Nehru Jacket',
  'Ceremonial Kurta Set',
  'Tailored Wool-Linen Trousers',
  'Full 2-Piece Suit',
  'Custom Ethnic Sherwani',
];

export const CustomRequestPage: React.FC = () => {
  const { currentCustomer, submitCustomRequest, navigate } = useStore();

  const [customerName, setCustomerName] = useState(currentCustomer?.fullName ?? '');
  const [customerEmail, setCustomerEmail] = useState(currentCustomer?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentCustomer?.phone ?? '');
  const [deliveryPincode, setDeliveryPincode] = useState(
    currentCustomer?.addresses[0]?.pincode ?? ''
  );

  const [garmentType, setGarmentType] = useState(GARMENT_TYPES[0]);
  const [fabricPreference, setFabricPreference] = useState('Two-Ply Giza Cotton');
  const [colourPreference, setColourPreference] = useState('Warm Ivory');
  const [occasionDate, setOccasionDate] = useState('');

  const [chest, setChest] = useState('');
  const [shoulder, setShoulder] = useState('');
  const [waist, setWaist] = useState('');
  const [sleeveLength, setSleeveLength] = useState('');
  const [garmentLength, setGarmentLength] = useState('');
  const [collarOrInseam, setCollarOrInseam] = useState('');

  const [designInstructions, setDesignInstructions] = useState('');
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  const [error, setError] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const remaining = Math.max(0, 3 - referenceImages.length);
    Array.from(files)
      .slice(0, remaining)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setReferenceImages((prev) => [...prev.slice(0, 2), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerName.trim() || !customerEmail.trim() || !designInstructions.trim()) {
      setError('Please fill in your contact details and design instructions.');
      return;
    }
    if (!validateIndianPhone(customerPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    const pinCheck = validateIndianPincode(deliveryPincode);
    if (!pinCheck.isValid) {
      setError(pinCheck.message);
      return;
    }
    if (!chest.trim() || !shoulder.trim() || !waist.trim()) {
      setError('Please provide at least Chest, Shoulder, and Waist measurements in inches.');
      return;
    }

    submitCustomRequest({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      garmentType,
      fabricPreference: fabricPreference.trim(),
      colourPreference: colourPreference.trim(),
      occasionDate: occasionDate || undefined,
      measurements: {
        chest: chest.trim(),
        shoulder: shoulder.trim(),
        waist: waist.trim(),
        sleeveLength: sleeveLength.trim() || 'Standard',
        garmentLength: garmentLength.trim() || 'Standard',
        collarOrInseam: collarOrInseam.trim() || 'Standard',
      },
      designInstructions: designInstructions.trim(),
      referenceImages,
      deliveryPincode: pinCheck.pincode,
    });

    navigate('custom-orders');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DDD6C9]">
        <div>
          <p className="text-xs text-[#77766F]">UV Bespoke Atelier · Made-to-Measure</p>
          <h1 className="mt-1 font-editorial text-3xl sm:text-5xl font-medium text-[#171717]">
            Request a Custom Garment
          </h1>
          <p className="mt-2 text-sm text-[#77766F] max-w-2xl">
            Share your garment brief, measurements, and reference imagery. Every custom commission
            receives an official ₹ quotation for your approval before tailoring begins.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('custom-orders')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171717] hover:text-[#77766F] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Track My Quotations
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-10">
        {/* Step 1: Garment Brief */}
        <section className="bg-white border border-[#DDD6C9] p-6 sm:p-8 space-y-5">
          <h2 className="font-editorial text-2xl font-medium">01. Garment &amp; Fabric Brief</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block">
              <span className="font-medium text-[#171717]">Garment Type *</span>
              <select
                value={garmentType}
                onChange={(e) => setGarmentType(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              >
                {GARMENT_TYPES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="font-medium text-[#171717]">Preferred Fabric *</span>
              <input
                type="text"
                required
                value={fabricPreference}
                onChange={(e) => setFabricPreference(e.target.value)}
                placeholder="e.g. Raw Tussar Silk, Belgian Linen, Giza Cotton"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              />
            </label>

            <label className="block">
              <span className="font-medium text-[#171717]">Colour &amp; Trim Preference *</span>
              <input
                type="text"
                required
                value={colourPreference}
                onChange={(e) => setColourPreference(e.target.value)}
                placeholder="e.g. Deep Charcoal with matte horn buttons"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              />
            </label>

            <label className="block">
              <span className="font-medium text-[#171717]">Target Occasion Date (Optional)</span>
              <input
                type="date"
                value={occasionDate}
                onChange={(e) => setOccasionDate(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              />
            </label>
          </div>
        </section>

        {/* Step 2: Measurements */}
        <section className="bg-white border border-[#DDD6C9] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h2 className="font-editorial text-2xl font-medium">02. Measurements (in Inches)</h2>
            <p className="text-xs text-[#77766F]">
              Measure over a light shirt for best accuracy
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            {[
              { label: 'Chest *', val: chest, set: setChest, ph: '40' },
              { label: 'Shoulder *', val: shoulder, set: setShoulder, ph: '18' },
              { label: 'Waist *', val: waist, set: setWaist, ph: '34' },
              { label: 'Sleeve Length', val: sleeveLength, set: setSleeveLength, ph: '25' },
              { label: 'Garment Length', val: garmentLength, set: setGarmentLength, ph: '29.5' },
              { label: 'Collar / Inseam', val: collarOrInseam, set: setCollarOrInseam, ph: '16' },
            ].map((field) => (
              <label key={field.label} className="block">
                <span className="font-medium text-[#171717]">{field.label}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={field.val}
                  onChange={(e) => field.set(e.target.value)}
                  placeholder={field.ph}
                  className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm font-mono"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Step 3: Design Instructions & Reference Images */}
        <section className="bg-white border border-[#DDD6C9] p-6 sm:p-8 space-y-5">
          <h2 className="font-editorial text-2xl font-medium">
            03. Design Instructions &amp; Reference Photographs
          </h2>

          <label className="block text-xs">
            <span className="font-medium text-[#171717]">
              Collar, Cuff, Lapel, Pocket &amp; Fit Instructions *
            </span>
            <textarea
              rows={4}
              required
              value={designInstructions}
              onChange={(e) => setDesignInstructions(e.target.value)}
              placeholder="Describe collar shape, button style, monogram initials, lining preference, or fit notes..."
              className="mt-1.5 w-full p-3.5 bg-[#FAF9F6] border border-[#DDD6C9] text-sm leading-relaxed focus:outline-none focus:border-[#171717]"
            />
          </label>

          <div>
            <p className="text-xs font-medium text-[#171717]">
              Reference Photographs (Optional · up to 3 images)
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-4">
              {referenceImages.map((src, idx) => (
                <div
                  key={idx}
                  className="relative w-24 aspect-[3/4] border border-[#DDD6C9] bg-[#E9E2D6]/40 overflow-hidden"
                >
                  <SafeImage
                    src={src}
                    alt={`Reference upload ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setReferenceImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove reference image"
                    className="absolute top-1 right-1 bg-[#171717] text-[#FAF9F6] p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {referenceImages.length < 3 && (
                <label className="w-24 aspect-[3/4] border border-dashed border-[#77766F] bg-[#FAF9F6] flex flex-col items-center justify-center gap-1.5 text-[11px] text-[#77766F] hover:border-[#171717] hover:text-[#171717] cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
            <p className="mt-2 text-[11px] text-[#77766F]">
              Images are previewed locally in this frontend build and prepared for private Supabase
              Storage bucket upload once connected.
            </p>
          </div>
        </section>

        {/* Step 4: Client Contact & PIN */}
        <section className="bg-white border border-[#DDD6C9] p-6 sm:p-8 space-y-5">
          <h2 className="font-editorial text-2xl font-medium">
            04. Contact Details for Quotation Delivery
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block">
              <span className="font-medium text-[#171717]">Full Name *</span>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#171717]">Email Address *</span>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#171717]">Indian Mobile Number *</span>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9820411234"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] text-sm"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#171717]">Delivery 6-Digit PIN Code *</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={deliveryPincode}
                onChange={(e) => setDeliveryPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="400001"
                className="mt-1.5 w-full px-3.5 py-2.5 min-h-[44px] bg-[#FAF9F6] border border-[#DDD6C9] font-mono text-sm"
              />
            </label>
          </div>
        </section>

        {error && (
          <div role="alert" className="p-4 bg-red-50 border border-red-200 text-xs text-red-900">
            {error}
          </div>
        )}

        <div className="bg-[#E9E2D6]/50 border border-[#DDD6C9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-[#171717] max-w-xl">
            <p className="font-semibold">Quotation Approval Policy</p>
            <p className="mt-1 text-[#77766F]">
              Submitting this form does not place a binding order. Our atelier reviews your brief
              and sends a formal ₹ quotation — you decide whether to approve and confirm via COD.
            </p>
          </div>

          <button
            type="submit"
            className="px-7 py-3.5 min-h-[48px] bg-[#171717] text-[#FAF9F6] text-xs font-semibold hover:bg-[#2a2a2a] transition-colors whitespace-nowrap shrink-0"
          >
            Submit for Quotation
          </button>
        </div>
      </form>
    </div>
  );
};
