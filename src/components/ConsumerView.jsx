import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import ProductQRCode from "./ProductQRCode";

export default function ConsumerView() {
    const { productId } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProduct() {
            if (!productId) return;
            try {
                const docRef = doc(db, "products", productId);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setProduct({ id: docSnap.id, ...docSnap.data() });
                } else {
                    console.log("No such document!");
                }
            } catch (error) {
                console.error("Error getting document:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchProduct();
    }, [productId]);

    if (loading) return <div className="flex justify-center items-center h-screen text-gray-500">Loading passport...</div>;
    if (!product) return <div className="flex justify-center items-center h-screen text-red-500">Product not found.</div>;

    return (
        <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 font-sans">
            <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg overflow-hidden md:max-w-2xl">
                <div className="md:flex">
                    <div className="md:shrink-0 bg-gray-200 flex items-center justify-center">
                        {/* If we had the image URL saved properly and accessibile, we would show it here */}
                        {product.image_url ? (
                            <img className="h-48 w-full object-cover md:h-full md:w-48" src={product.image_url} alt={product.brand_name} onError={(e) => e.target.style.display = 'none'} />
                        ) : (
                            <div className="h-48 w-full md:h-full md:w-48 bg-gray-300 flex items-center justify-center text-gray-500">No Image</div>
                        )}
                    </div>
                    <div className="p-8 w-full">
                        <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">Digital Product Passport</div>
                        <h1 className="block mt-1 text-2xl leading-tight font-bold text-black">{product.brand_name}</h1>

                        <div className="mt-6 grid grid-cols-2 gap-4">
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <span className="block text-xs text-gray-500 uppercase">ABV</span>
                                <span className="text-lg font-medium text-gray-900">{product.abv_percent}%</span>
                            </div>
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <span className="block text-xs text-gray-500 uppercase">Volume</span>
                                <span className="text-lg font-medium text-gray-900">{product.volume_value} ml</span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <h3 className="text-sm font-medium text-gray-900 mb-2">Ingredients</h3>
                            <div className="flex flex-wrap gap-2">
                                {product.ingredients_list && product.ingredients_list.map((ingredient, idx) => (
                                    <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        {ingredient}
                                    </span>
                                ))}
                                {(!product.ingredients_list || product.ingredients_list.length === 0) && (
                                    <span className="text-gray-500 text-sm italic">No ingredients listed.</span>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 border-t pt-6">
                            <h3 className="text-sm font-medium text-gray-900 mb-4">Share Passport</h3>
                            <div className="flex justify-center">
                                <ProductQRCode productId={product.id} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
