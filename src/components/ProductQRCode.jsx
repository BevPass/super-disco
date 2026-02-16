import { QRCodeCanvas } from "qrcode.react";
import { useRef } from "react";

export default function ProductQRCode({ productId }) {
    const qrRef = useRef();

    const downloadQR = () => {
        const canvas = qrRef.current.querySelector("canvas");
        const url = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = url;
        link.download = `bevpass-${productId}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const productUrl = `${window.location.origin}/p/${productId}`;

    return (
        <div className="flex flex-col items-center space-y-3">
            <div ref={qrRef} className="p-2 bg-white rounded shadow-sm border border-gray-100">
                <QRCodeCanvas
                    value={productUrl}
                    size={128}
                    level={"H"}
                    includeMargin={true}
                />
            </div>
            <button
                onClick={downloadQR}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-medium underline"
            >
                Download QR Code
            </button>
        </div>
    );
}
