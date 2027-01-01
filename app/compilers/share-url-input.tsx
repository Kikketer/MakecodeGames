interface ShareUrlInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function ShareUrlInput({ value, onChange, disabled }: ShareUrlInputProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-sans text-sm font-bold text-makecode-tan">
        MakeCode share URL <span className="font-normal">(optional instead of a PNG)</span>
      </span>
      <input
        type="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://arcade.makecode.com/S12345-67890-12345-67890"
        disabled={disabled}
        className="rounded-lg border-4 border-makecode-black bg-makecode-white px-3 py-2 font-mono text-sm text-makecode-black placeholder:text-makecode-tan disabled:opacity-50"
      />
    </label>
  );
}
