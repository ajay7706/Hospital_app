import { Link } from 'react-router-dom';
import {
  MapPin,
  Star,
  ArrowRight,
  Ambulance,
  Building2,
  Clock,
  Check,
  Stethoscope,
  CalendarDays,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HospitalCardProps {
  hospital: any;
}

// "08:00 - 20:00" jaisi hours string se current open/closed status nikalta hai
const getOpenStatus = (hours?: string): boolean | null => {
  if (!hours) return null;
  const [openStr, closeStr] = hours.split('-').map((t) => t.trim());
  const toMinutes = (t?: string) => {
    if (!t) return null;
    const match = t.match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  };
  const open = toMinutes(openStr);
  const close = toMinutes(closeStr);
  if (open === null || close === null) return null;
  const now = new Date();
  const current = now.getHours() * 60 + now.getMinutes();
  return current >= open && current <= close;
};

export const HospitalCard = ({ hospital }: HospitalCardProps) => {
  const isOpen = getOpenStatus(hospital.hours);
  const isClosed = isOpen === false;
  const detailUrl = `/hospital-details?id=${hospital.id}`;
  const specialties: string[] = Array.isArray(hospital.specialties) ? hospital.specialties : [];
  // Defaults: agar user ne Branch / Ambulance / OPD set nahi kiya to fallback dikhate hain,
  // set karne par actual value hi dikhegi. Branch ka default 0 hai.
  const branchCount = Number(hospital.branchCount) > 0 ? Number(hospital.branchCount) : 0;
  const hasAmbulance = !!hospital.ambulanceAvailable;
  const hasOpd = Number(hospital.opdCharge) > 0;

  return (
    <>
      {/* ===== Normal phone (below md): simple card =====
          Sirf image + hospital name + location + OPD charge + View Hospital button */}
      <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-lg md:hidden">
        <Link to={detailUrl} className="relative block h-36 w-full shrink-0 overflow-hidden">
          <img
            src={hospital.image || '/assets/hospital-1.jpg'}
            alt={hospital.name}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Rating Badge */}
          <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-foreground shadow-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {hospital.rating}
          </span>
        </Link>

        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-foreground">
            {hospital.name}
          </h3>

          <div className="flex items-center gap-1 text-[11px] font-medium text-foreground/80">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="truncate">{hospital.location}</span>
          </div>

          <div className="inline-flex w-fit items-center gap-1 rounded-md border border-emerald-100 bg-emerald-50 px-2 py-0.5">
            <span className="text-[9px] font-bold uppercase tracking-tight text-emerald-600">OPD:</span>
            <span className="text-xs font-black text-emerald-700">
              {hasOpd ? `₹${hospital.opdCharge}` : '₹0'}
            </span>
          </div>

          <Link to={detailUrl} className="mt-auto block pt-1">
            <Button className="h-8 w-full rounded-lg text-[11px] font-bold">View Hospital</Button>
          </Link>
        </div>
      </div>

      {/* ===== Desktop-mode mobile / tablet / laptop (md and up): full card ===== */}
      <div className="group hidden h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg md:flex">
      {/* Image Section */}
      <Link to={detailUrl} className="relative block h-28 w-full shrink-0 overflow-hidden sm:h-32">
        <img
          src={hospital.image || '/assets/hospital-1.jpg'}
          alt={hospital.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Verified Badge */}
        <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm">
          <Check className="h-3 w-3" strokeWidth={3} /> Verified
        </span>

        {/* Rating Badge */}
        <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-foreground shadow-sm">
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {hospital.rating}
        </span>

        {/* Distance Badge (only if distance is available) */}
        {hospital.distance && (
          <span className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-sm">
            <MapPin className="h-3 w-3" /> {hospital.distance}
          </span>
        )}
      </Link>

      {/* Content Section */}
      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        {/* Name */}
        <Link to={detailUrl} className="block">
          <h3 className="line-clamp-1 text-sm font-extrabold text-foreground transition-colors group-hover:text-primary">
            {hospital.name}
          </h3>
        </Link>

        {/* Location */}
        <div className="flex items-center gap-1 text-[11px] font-medium text-foreground/80">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span className="truncate">{hospital.location}</span>
        </div>

        {/* Open Now + Hours */}
        <div className={cn('flex items-center gap-2 rounded-lg px-2 py-1', isClosed ? 'bg-red-50' : 'bg-emerald-50')}>
          <Clock className={cn('h-3.5 w-3.5 shrink-0', isClosed ? 'text-red-500' : 'text-emerald-600')} />
          <span className={cn('shrink-0 text-[11px] font-extrabold', isClosed ? 'text-red-600' : 'text-emerald-600')}>
            {isClosed ? 'Closed' : 'Open Now'}
          </span>
          {hospital.hours && (
            <>
              <span className={cn('h-3 w-px shrink-0', isClosed ? 'bg-red-200' : 'bg-emerald-200')} />
              <span className="truncate text-[11px] font-semibold text-foreground">{hospital.hours}</span>
            </>
          )}
        </div>

        {/* Ambulance | Branches (defaults dikhte hain agar set na ho) */}
        <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 text-[11px] font-bold',
              hasAmbulance ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            <Ambulance className={cn('h-4 w-4', hasAmbulance ? 'text-red-500' : 'text-muted-foreground')} />
            {hasAmbulance ? 'Ambulance' : 'No Ambulance'}
          </span>
          <span className="h-4 w-px bg-border" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-foreground">
            <Building2 className="h-4 w-4 text-primary" /> {branchCount} {branchCount === 1 ? 'Branch' : 'Branches'}
          </span>
        </div>

        {/* Specialties */}
        {specialties.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Stethoscope className="h-3.5 w-3.5 text-primary" />
              <span className="text-[11px] font-bold text-foreground">Specialties</span>
            </div>
            <div className="flex flex-nowrap gap-1 overflow-hidden">
              {specialties.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="shrink-0 whitespace-nowrap rounded-full border border-primary/15 bg-primary/5 px-2 py-0.5 text-[9px] font-semibold text-primary"
                >
                  {s}
                </span>
              ))}
              {specialties.length > 3 && (
                <span className="shrink-0 whitespace-nowrap rounded-full border border-primary/15 bg-primary/5 px-2 py-0.5 text-[9px] font-semibold text-primary">
                  +{specialties.length - 3} More
                </span>
              )}
            </div>
          </div>
        )}

        {/* OPD Consultation Fee (default "On Request" agar user ne set na kiya ho) */}
        <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-2 py-1">
          <span
            className={cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
              hasOpd ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground',
            )}
          >
            ₹
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              OPD Consultation Fee
            </p>
            <p className="text-sm font-black text-foreground">{hasOpd ? `₹${hospital.opdCharge}` : 'On Request'}</p>
          </div>
          <span className="shrink-0 text-right text-[9px] font-medium leading-tight text-muted-foreground">
            {hasOpd ? (
              <>
                Fee subject to
                <br />
                confirmation
              </>
            ) : (
              <>
                Contact
                <br />
                hospital
              </>
            )}
          </span>
        </div>

        {/* Single Action Button */}
        <Link to={detailUrl} className="mt-auto block pt-0.5">
          <Button className="group/btn h-8 w-full rounded-lg text-[11px] font-bold">
            <CalendarDays className="mr-1.5 h-4 w-4" />
            View Hospital
            <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </Link>
      </div>
      </div>
    </>
  );
};
