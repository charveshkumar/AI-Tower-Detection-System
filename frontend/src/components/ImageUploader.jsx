import { useCallback, useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud, AlertCircle } from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/mpo'];
const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.mpo'];
const MAX_SIZE_MB = 15;

export default function ImageUploader({
  file,
  previewUrl,
  imageDims,
  onFileSelect,
  onRemove,
  disabled,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const validateAndSelect = useCallback(
    (selectedFile) => {
      setError('');
      if (!selectedFile) return;

      const lowerName = selectedFile.name.toLowerCase();
      const validExt = ALLOWED_EXTS.some((ext) => lowerName.endsWith(ext));
      const validMime =
        !selectedFile.type || ALLOWED_TYPES.includes(selectedFile.type.toLowerCase());

      if (!validExt || !validMime) {
        setError('Unsupported format. Please upload a JPG, JPEG, PNG, or MPO image.');
        return;
      }

      if (selectedFile.size === 0) {
        setError('The selected file is empty.');
        return;
      }

      if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`File exceeds the ${MAX_SIZE_MB} MB upload limit.`);
        return;
      }

      onFileSelect(selectedFile);
    },
    [onFileSelect]
  );

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    validateAndSelect(e.dataTransfer.files?.[0]);
  };

  const handleInputChange = (e) => {
    validateAndSelect(e.target.files?.[0]);
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      {!previewUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              inputRef.current?.click();
            }
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
            dragging
              ? 'border-[#2563EB] bg-[#DBEAFE]/60'
              : 'border-[#60A5FA] bg-[#EFF6FF] hover:border-[#2563EB] hover:bg-[#DBEAFE]/40'
          } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#2563EB] shadow-sm">
            <UploadCloud className="h-7 w-7" />
          </div>
          <p className="mt-4 text-sm font-bold text-[#1E3A8A]">Upload Tower Image</p>
          <p className="mt-1 text-xs text-[#64748B]">
            Drag and drop your image here or browse from your device.
          </p>
          <p className="mt-1 text-[11px] text-[#64748B]">
            Supported formats: JPG, JPEG, PNG, MPO • Maximum size {MAX_SIZE_MB} MB
          </p>
          <button
            type="button"
            disabled={disabled}
            className="btn-secondary mt-5 inline-flex items-center gap-2 px-4 py-2 text-xs"
          >
            <ImagePlus className="h-4 w-4" />
            Browse Image
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0F172A]">{file?.name}</p>
              <p className="text-xs text-[#64748B]">
                {file ? `${(file.size / 1024).toFixed(1)} KB` : ''}
                {imageDims ? ` • ${imageDims.width} × ${imageDims.height} px` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="btn-danger inline-flex items-center gap-1.5 px-3 py-1.5 text-xs disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove Image
            </button>
          </div>
          <div className="flex max-h-80 items-center justify-center bg-[#F8FAFC] p-3">
            <img
              src={previewUrl}
              alt="Uploaded tower preview"
              className="max-h-72 w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.mpo,image/jpeg,image/png,image/mpo"
        onChange={handleInputChange}
        className="hidden"
      />

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#EF4444]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
