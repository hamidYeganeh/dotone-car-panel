type LicensePlateProps = {
  prefix: string;
  letter: string;
  serial: string;
  region: string;
};

export function LicensePlate({ prefix, letter, serial, region }: LicensePlateProps) {
  return (
    <span className="license-plate" dir="ltr">
      <span className="sr-only">پلاک {prefix} {letter} {serial}، ایران {region}</span>
      <span className="license-plate-country" aria-hidden="true">
        <span className="license-plate-flag" />
        <span lang="en">I.R.<br />IRAN</span>
      </span>
      <span className="license-plate-number" aria-hidden="true">
        <span>{prefix}</span><span>{letter}</span><span>{serial}</span>
      </span>
      <span className="license-plate-region" aria-hidden="true">
        <span>ایران</span><strong>{region}</strong>
      </span>
    </span>
  );
}
