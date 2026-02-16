import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { storage, db } from "../firebase";
import { ref, uploadBytes } from "firebase/storage";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { Link } from "react-router-dom";

export default function ProducerDashboard() {
    const [uploading, setUploading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [currentProduct, setCurrentProduct] = useState(null);
    const { register, handleSubmit, reset, setValue } = useForm();

    // Temporary User ID for prototype
    const userId = "test-producer-1";

    // Listen for product updates
    useEffect(() => {
        if (!imagePreview) return;

        // This is a simplified listener. In a real app, we'd query by a unique upload ID or similar.
        // Here, we listen for the most recent "needs_review" product for this user.
        const q = query(
            collection(db, "products"),
            where("producer_id", "==", userId),
            where("status", "==", "needs_review")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                // Just take the first one found for now
                const productData = snapshot.docs[0].data();
                const productId = snapshot.docs[0].id;

                setCurrentProduct({ id: productId, ...productData });

                // Populate form
                setValue("brand_name", productData.brand_name || "");
                setValue("abv_percent", productData.abv_percent || "");
                setValue("volume_value", productData.volume_value || "");
                setValue("ingredients_list", productData.ingredients_list ? productData.ingredients_list.join(", ") : "");
            }
        });

        return () => unsubscribe();
    }, [imagePreview, userId, setValue]);

    const onFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const fileRef = ref(storage, `labels/${userId}/${Date.now()}_${file.name}`);
        setUploading(true);
        setImagePreview(URL.createObjectURL(file));
        setCurrentProduct(null); // Reset current product while processing
        reset();

        try {
            await uploadBytes(fileRef, file);
            // create cloud function will pick this up
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed!");
        } finally {
            setUploading(false);
        }
    };

    const onSubmit = async (data) => {
        if (!currentProduct) return;

        const productRef = doc(db, "products", currentProduct.id);

        // Convert ingredients string back to array
        const ingredientsArray = data.ingredients_list.split(",").map(i => i.trim());

        try {
            await updateDoc(productRef, {
                brand_name: data.brand_name,
                abv_percent: parseFloat(data.abv_percent),
                volume_value: parseFloat(data.volume_value),
                ingredients_list: ingredientsArray,
                status: "verified"
            });
            alert("Product Verified!");
        } catch (error) {
            console.error("Error verifying product", error);
            alert("Error saving product.");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Producer Dashboard</h1>
                <p className="text-gray-600">Upload label images to generate digital passports.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Left Column: Upload & Preview */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <h2 className="text-xl font-semibold mb-4">1. Upload Label</h2>

                    <div className="mb-6">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={onFileChange}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                    </div>

                    {uploading && <p className="text-blue-600">Uploading...</p>}

                    {imagePreview && (
                        <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-2">
                            <img src={imagePreview} alt="Label Preview" className="max-w-full h-auto rounded" />
                        </div>
                    )}
                </div>

                {/* Right Column: AI Data & Verification */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">2. Verify Data</h2>
                        {currentProduct && (
                            <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">AI Processing Complete</span>
                        )}
                    </div>

                    {!imagePreview && <p className="text-gray-400 italic">Upload an image to start processing.</p>}
                    {imagePreview && !currentProduct && !uploading && (
                        <div className="flex items-center space-x-2 text-blue-600 animate-pulse">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                            <span>AI extracting data...</span>
                        </div>
                    )}

                    {currentProduct && (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Brand Name</label>
                                <input {...register("brand_name")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">ABV (%)</label>
                                    <input type="number" step="0.1" {...register("abv_percent")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Volume (ml)</label>
                                    <input type="number" {...register("volume_value")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Ingredients (comma separated)</label>
                                <textarea {...register("ingredients_list")} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border p-2" />
                            </div>

                            <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                Save & Verify
                            </button>

                            {currentProduct.status === 'verified' && (
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <Link to={`/p/${currentProduct.id}`} target="_blank" className="text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center">
                                        View Public Passport &rarr;
                                    </Link>
                                </div>
                            )}
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
