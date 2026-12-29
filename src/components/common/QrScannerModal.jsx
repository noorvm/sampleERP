import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  QrCode,
  X,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const KEY_ALIASES = {
  productName: ['productname', 'name', 'title', 'item', 'itemname', 'product'],
  brand: ['brand', 'manufacturer', 'make', 'company'],
  modelNo: ['modelno', 'model', 'modelnumber', 'partno'],
  serialNo: ['serialno', 'serial', 'serialnumber', 'sn', 'imei'],
  unit: ['unit', 'uom'],
  qty: ['qty', 'quantity', 'count', 'stock'],
  hsnCode: ['hsncode', 'hsn', 'sac', 'hsnsac'],
  discountPct: ['discountpct', 'discount', 'disc', 'discpct'],
  warrantyPeriod: ['warrantyperiod', 'warranty'],
  vendor: ['vendor', 'vendorname', 'supplier', 'suppliername'],
  igstPct: ['igstpct', 'gstpct', 'gst', 'igst', 'tax', 'taxpct', 'gstrate'],
  landingCost: [
    'landingcost',
    'purchasedprice',
    'purchaseprice',
    'cost',
    'costprice',
    'rate',
    'price',
    'buyprice',
  ],
  mrp: ['mrp', 'retailprice', 'maxretailprice'],
  sellPrice: ['sellprice', 'sellingprice', 'gstexclusiverate', 'exclprice'],
  marginPct: ['marginpct', 'margin'],
  qrCode: ['qrcode', 'qr', 'barcode', 'code', 'sku', 'ean', 'upc', 'id'],
};

const VALID_UNITS = ['Pcs', 'Box', 'Set', 'Nos', 'Kg'];

function normalizeUnit(val) {
  if (!val) return '';
  const lower = String(val).trim().toLowerCase();
  const matched = VALID_UNITS.find((u) => u.toLowerCase() === lower);
  if (matched) return matched;
  if (lower === 'pc' || lower === 'piece' || lower === 'pieces') return 'Pcs';
  if (lower === 'boxes') return 'Box';
  if (lower === 'sets') return 'Set';
  if (lower === 'no' || lower === 'number' || lower === 'numbers') return 'Nos';
  if (lower === 'kgs' || lower === 'kilogram') return 'Kg';
  return '';
}

function normalizeKey(rawKey) {
  return String(rawKey || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function mapRawObjectToFields(obj) {
  const fields = {};
  const entries = Object.entries(obj || {});
  for (const [k, v] of entries) {
    if (v === null || v === undefined || String(v).trim() === '') continue;
    const nk = normalizeKey(k);
    for (const [target, aliases] of Object.entries(KEY_ALIASES)) {
      if (aliases.includes(nk) && fields[target] === undefined) {
        fields[target] = String(v).trim();
        break;
      }
    }
  }
  if (fields.unit) {
    fields.unit = normalizeUnit(fields.unit) || undefined;
  }
  return fields;
}

/**
 * Parses scanned QR/barcode content into product form fields.
 * Supports JSON payloads, key:value / key=value text, existing product matches,
 * or raw QR/barcode strings.
 */
export function parseProductQrPayload(rawText, existingProducts = []) {
  const raw = String(rawText || '').trim();
  if (!raw) {
    return { mode: 'empty', raw: '', fields: {}, matchedProduct: null };
  }

  // 1. Try JSON payload
  if (raw.startsWith('{') && raw.endsWith('}')) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const fields = mapRawObjectToFields(parsed);
        if (!fields.qrCode) fields.qrCode = raw;
        return { mode: 'json', raw, fields, matchedProduct: null };
      }
    } catch {
      // Fall through to other formats
    }
  }

  // 2. Try key:value or key=value pairs (multiline, semicolon, or pipe separated)
  if (/[:=]/.test(raw) && (raw.includes('\n') || raw.includes(';') || raw.includes('|'))) {
    const parts = raw
      .split(/[\n;|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const kvObj = {};
    let validPairs = 0;
    for (const part of parts) {
      const match = part.match(/^([^:=]+)\s*[:=]\s*(.+)$/);
      if (match) {
        kvObj[match[1].trim()] = match[2].trim();
        validPairs += 1;
      }
    }
    if (validPairs >= 2) {
      const fields = mapRawObjectToFields(kvObj);
      if (!fields.qrCode) fields.qrCode = raw.slice(0, 80);
      if (Object.keys(fields).length > 1) {
        return { mode: 'kv', raw, fields, matchedProduct: null };
      }
    }
  }

  // 3. Match against existing products by barcode, qrCode, id, or serialNo
  const needle = raw.toLowerCase();
  const matched = existingProducts.find((p) => {
    const candidates = [p.qrCode, p.barcode, p.id, p.serialNo]
      .filter(Boolean)
      .map((c) => String(c).trim().toLowerCase());
    return candidates.includes(needle);
  });

  if (matched) {
    return {
      mode: 'matched',
      raw,
      matchedProduct: matched,
      fields: {
        qrCode: raw,
        productName: matched.name || '',
        brand: matched.brand || '',
        modelNo: matched.modelNo || '',
        serialNo: matched.serialNo || '',
        unit: normalizeUnit(matched.unit) || 'Pcs',
        hsnCode: matched.hsnCode || '',
        igstPct:
          matched.gstPct !== undefined && matched.gstPct !== null
            ? String(matched.gstPct)
            : '',
        landingCost: matched.purchasedPrice ? String(matched.purchasedPrice) : '',
        mrp: matched.mrp ? String(matched.mrp) : '',
        vendor: matched.vendorName || '',
      },
    };
  }

  // 4. Plain QR / barcode string for a new product
  return {
    mode: 'code',
    raw,
    matchedProduct: null,
    fields: { qrCode: raw },
  };
}

async function decodeWithBarcodeDetector(source) {
  if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
    return null;
  }
  try {
    const detector = new window.BarcodeDetector({
      formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e'],
    });
    const results = await detector.detect(source);
    if (Array.isArray(results) && results.length > 0 && results[0].rawValue) {
      return String(results[0].rawValue).trim();
    }
  } catch {
    // Ignore unsupported detector errors
  }
  return null;
}

export default function QrScannerModal({
  isOpen,
  onClose,
  onScan,
  title = 'Scan Product QR Code',
  subtitle = 'Point your camera at the product QR code to auto-fill details',
  hint = 'Hold the product QR code inside the frame to auto-fill the form.',
  successTitle = 'QR Code Scanned',
}) {
  const [cameraStatus, setCameraStatus] = useState('idle'); // idle | starting | active | error
  const [cameraError, setCameraError] = useState('');
  const [detectedValue, setDetectedValue] = useState('');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const handledRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const handleSuccess = useCallback(
    (code) => {
      const cleaned = String(code || '').trim();
      if (!cleaned || handledRef.current) return;
      handledRef.current = true;
      stopCamera();
      setDetectedValue(cleaned);
      setTimeout(() => {
        onScan(cleaned);
        onClose();
      }, 280);
    },
    [onClose, onScan, stopCamera]
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError('');
    setCameraStatus('starting');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('error');
      setCameraError('Camera access is not available in this browser or context.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      if (!isOpen || handledRef.current || !videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      setCameraStatus('active');

      const scanFrame = async () => {
        if (!streamRef.current || handledRef.current) return;
        const vid = videoRef.current;
        const canvas = canvasRef.current;
        if (vid && canvas && vid.readyState >= 2 && vid.videoWidth > 0) {
          canvas.width = vid.videoWidth;
          canvas.height = vid.videoHeight;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);

          try {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qrResult = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'attemptBoth',
            });
            if (qrResult && qrResult.data) {
              handleSuccess(qrResult.data);
              return;
            }
          } catch {
            // Keep scanning on frame error
          }

          const nativeResult = await decodeWithBarcodeDetector(canvas);
          if (nativeResult) {
            handleSuccess(nativeResult);
            return;
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err) {
      setCameraStatus('error');
      if (err && err.name === 'NotAllowedError') {
        setCameraError('Camera permission was denied. Please allow camera access and retry.');
      } else if (err && err.name === 'NotFoundError') {
        setCameraError('No camera device was detected.');
      } else {
        setCameraError('Could not start the camera stream.');
      }
    }
  }, [handleSuccess, isOpen, stopCamera]);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return undefined;
    }

    handledRef.current = false;
    setDetectedValue('');
    startCamera();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopCamera();
    };
  }, [isOpen, onClose, startCamera, stopCamera]);

  if (!isOpen) return null;

  return (
    <div className="pd-backdrop qr-scan-backdrop" onClick={onClose}>
      <div
        className="qr-scan-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="qr-scan-header">
          <div className="qr-scan-header-left">
            <div className="qr-scan-header-icon">
              <QrCode size={18} />
            </div>
            <div>
              <h2 className="qr-scan-title">{title}</h2>
              <p className="qr-scan-subtitle">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            className="si-close-btn"
            onClick={onClose}
            aria-label="Close scanner"
          >
            <X size={18} />
          </button>
        </div>

        <div className="qr-scan-body">
          {detectedValue ? (
            <div className="qr-scan-success">
              <CheckCircle2 size={36} />
              <div className="qr-scan-success-title">{successTitle}</div>
              <div className="qr-scan-success-code">{detectedValue}</div>
            </div>
          ) : (
            <div className="qr-scan-camera-wrap">
              <div className="qr-scan-viewport">
                <video
                  ref={videoRef}
                  className="qr-scan-video"
                  playsInline
                  muted
                />
                <canvas ref={canvasRef} style={{ display: 'none' }} />

                {cameraStatus === 'active' && (
                  <div className="qr-scan-overlay" aria-hidden="true">
                    <div className="qr-scan-reticle">
                      <span className="qr-corner qr-tl" />
                      <span className="qr-corner qr-tr" />
                      <span className="qr-corner qr-bl" />
                      <span className="qr-corner qr-br" />
                      <span className="qr-scan-line" />
                    </div>
                  </div>
                )}

                {cameraStatus === 'starting' && (
                  <div className="qr-scan-state">
                    <RefreshCw size={24} className="qr-scan-spin" />
                    <span>Starting camera...</span>
                  </div>
                )}

                {cameraStatus === 'error' && (
                  <div className="qr-scan-state is-error">
                    <AlertCircle size={26} />
                    <p>{cameraError}</p>
                    <button
                      type="button"
                      className="qr-scan-secondary-btn"
                      onClick={startCamera}
                    >
                      <RefreshCw size={13} />
                      <span>Retry Camera</span>
                    </button>
                  </div>
                )}
              </div>
              <p className="qr-scan-hint">{hint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
