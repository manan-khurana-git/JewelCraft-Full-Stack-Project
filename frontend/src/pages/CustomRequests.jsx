
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import {
  X,
  Gem,
  Clock,
  CheckCircle2,
  XCircle,
  ImagePlus,
  Send,
  RefreshCw,
  LoaderCircle,
  FileText,
  CalendarDays,
  IndianRupee,
  ArrowRight,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("jewelcraft-token")}`,
  },
});

const initialForm = {
  jewelleryType: "",
  description: "",
  metalType: "Not Sure",
  purity: "",
  gemstone: "",
  budget: "",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const statusStyle = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700",
  ACCEPTED: "border-green-200 bg-green-50 text-green-700",
  REJECTED: "border-red-200 bg-red-50 text-red-700",
};

function CustomRequests() {
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("submit");

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/custom-requests/my`,
        authConfig()
      );

      setRequests(response.data.requests || []);
    } catch (err) {
      console.error("Fetch custom requests:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your custom requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setImage(selectedFile);
    setImagePreview(URL.createObjectURL(selectedFile));
    setError("");
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.jewelleryType || !form.description.trim()) {
      setError("Please select jewellery type and enter a description.");
      return;
    }

    if (form.description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    if (
      form.budget !== "" &&
      (!Number.isFinite(Number(form.budget)) ||
        Number(form.budget) < 0)
    ) {
      setError("Please enter a valid budget.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (value !== "") formData.append(key, value);
      });

      if (image) {
        formData.append("referenceImage", image);
      }

      const response = await axios.post(
        `${API_URL}/custom-requests`,
        formData,
        authConfig()
      );

      setMessage(
        response.data.message ||
          "Your custom jewellery request was submitted successfully."
      );

      setForm(initialForm);
      removeImage();

      await fetchRequests();
      setActiveTab("requests");
    } catch (err) {
      console.error("Submit custom request:", err);

      setError(
        err.response?.data?.message ||
          "Unable to submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status) => {
    if (status === "ACCEPTED") return <CheckCircle2 size={17} />;
    if (status === "REJECTED") return <XCircle size={17} />;
    return <Clock size={17} />;
  };

  const inputClass =
    "w-full rounded-xl border border-[#EAE5DC] bg-white px-4 py-3.5 text-sm text-[#514536] outline-none transition placeholder:text-[#A09585] focus:border-[#A78651] focus:ring-2 focus:ring-[#A78651]/10";

  return (
    <div className="custom-requests-page min-h-screen w-full bg-[#F8F6F1] text-[#30271E]">
      <main className="custom-requests-container mx-auto">

        {/* INTRO */}
        <section className="custom-requests-heading mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <Gem size={19} className="text-[#A78651]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#A78651]">
              Made Just For You
            </p>
          </div>

          <h1 className="font-serif text-3xl leading-tight text-[#30271E] sm:text-4xl lg:text-5xl">
            Custom Jewellery Requests
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#958878] sm:text-base">
            Have a unique jewellery idea? Tell us what you have in mind.
            Our team will review your requirements and let you know
            whether we can create it for you.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs text-[#887D6D]">
            <span className="flex items-center gap-2">
              <FileText size={15} className="text-[#A78651]" />
              Share your idea
            </span>

            <span className="flex items-center gap-2">
              <Gem size={15} className="text-[#A78651]" />
              Our team reviews it
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[#A78651]" />
              Receive our decision
            </span>
          </div>
        </section>

        {/* TABS */}
        <div className="custom-requests-tabs mx-auto mb-9 flex w-full max-w-md rounded-xl border border-[#EAE5DC] bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => {
              setActiveTab("submit");
              setError("");
              setMessage("");
            }}
            className={`flex-1 rounded-lg px-4 py-3 text-sm font-medium transition ${
              activeTab === "submit"
                ? "bg-[#30271E] text-white"
                : "text-[#958878] hover:text-[#30271E]"
            }`}
          >
            Submit Request
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("requests");
              setError("");
              setMessage("");
              fetchRequests();
            }}
            className={`flex-1 rounded-lg px-4 py-3 text-sm font-medium transition ${
              activeTab === "requests"
                ? "bg-[#30271E] text-white"
                : "text-[#958878] hover:text-[#30271E]"
            }`}
          >
            My Requests ({requests.length})
          </button>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mx-auto mb-6 flex max-w-4xl items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="mx-auto mb-6 flex max-w-4xl items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <p>{message}</p>
          </div>
        )}

        {/* SUBMIT FORM */}
        {activeTab === "submit" && (
          <form
            onSubmit={handleSubmit}
            className="custom-requests-form mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-[0_12px_40px_rgba(48,39,30,0.06)]"
          >
            <div className="border-b border-[#EAE5DC] bg-[#FCFBF8] px-6 py-7 sm:px-9">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A78651]">
                Your Idea, Our Craft
              </p>

              <h2 className="mt-2 font-serif text-2xl text-[#30271E] sm:text-3xl">
                Tell Us Your Design Idea
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#958878]">
                Share your requirements. Our team will review your request.
              </p>
            </div>

            <div className="custom-requests-form-content space-y-8 p-6 sm:p-9">

              {/* JEWELLERY TYPE */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-[#514536]">
                  Type of Jewellery <span className="text-red-500">*</span>
                </label>

                <select
                  name="jewelleryType"
                  value={form.jewelleryType}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select jewellery type</option>
                  <option value="Ring">Ring</option>
                  <option value="Necklace">Necklace</option>
                  <option value="Earrings">Earrings</option>
                  <option value="Bracelet">Bracelet</option>
                  <option value="Pendant">Pendant</option>
                  <option value="Bangle">Bangle</option>
                  <option value="Mangalsutra">Mangalsutra</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* DESCRIPTION */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label className="text-sm font-semibold text-[#514536]">
                    Describe Your Jewellery Idea{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <span className="text-xs text-[#A09585]">
                    {form.description.length}/2000
                  </span>
                </div>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={6}
                  placeholder="Describe the jewellery you want, its design, size, appearance or any special details..."
                  className={`${inputClass} min-h-[160px] resize-y leading-7`}
                />
              </div>

              {/* METAL AND PURITY */}
              <div className="custom-requests-field-grid grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-3 block text-sm font-semibold text-[#514536]">
                    Preferred Metal
                  </label>

                  <select
                    name="metalType"
                    value={form.metalType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="Not Sure">Not Sure</option>
                    <option value="Gold">Gold</option>
                    <option value="Silver">Silver</option>
                    <option value="Platinum">Platinum</option>
                    <option value="Rose Gold">Rose Gold</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-[#514536]">
                    Purity (Optional)
                  </label>

                  <input
                    type="text"
                    name="purity"
                    value={form.purity}
                    onChange={handleChange}
                    placeholder="e.g. 18K, 22K, 925"
                    maxLength={30}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* GEMSTONE AND BUDGET */}
              <div className="custom-requests-field-grid grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-3 block text-sm font-semibold text-[#514536]">
                    Gemstone Preference
                  </label>

                  <input
                    type="text"
                    name="gemstone"
                    value={form.gemstone}
                    onChange={handleChange}
                    placeholder="e.g. Diamond, Ruby, Emerald"
                    maxLength={100}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-3 block text-sm font-semibold text-[#514536]">
                    Approximate Budget (₹)
                  </label>

                  <div className="flex items-center rounded-xl border border-[#EAE5DC] px-4 focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/10">
                    <IndianRupee
                      size={17}
                      className="shrink-0 text-[#A78651]"
                    />

                    <input
                      type="number"
                      name="budget"
                      value={form.budget}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      placeholder="Your approximate budget"
                      className="w-full border-0 bg-transparent px-3 py-3.5 text-sm outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* IMAGE UPLOAD */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-[#514536]">
                  Reference Image (Optional)
                </label>

                <p className="mb-4 text-sm leading-6 text-[#958878]">
                  Upload a picture of a design that inspires you.
                  Maximum size: 5 MB.
                </p>

                {!imagePreview ? (
                  <label className="custom-requests-upload flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCD3C5] bg-[#FCFBF9] px-5 py-9 text-center transition hover:border-[#A78651] hover:bg-[#F8F6F1]">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F2EBDD] text-[#A78651]">
                      <ImagePlus size={25} />
                    </div>

                    <span className="mt-4 text-sm font-semibold text-[#655846]">
                      Upload Reference Image
                    </span>

                    <span className="mt-2 text-xs text-[#A09585]">
                      JPG, PNG or other image formats
                    </span>

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative inline-block max-w-full">
                    <img
                      src={imagePreview}
                      alt="Jewellery reference"
                      className="max-h-64 max-w-full rounded-xl border border-[#EAE5DC] object-contain"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      aria-label="Remove image"
                      className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full bg-red-500 text-white shadow-lg hover:bg-red-600"
                    >
                      <X size={17} />
                    </button>

                    <p className="mt-2 text-xs text-[#958878]">
                      {image?.name}
                    </p>
                  </div>
                )}
              </div>

              {/* SUBMIT */}
              <div className="border-t border-[#EAE5DC] pt-7">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#30271E] px-7 py-4 text-sm font-semibold tracking-wide text-white shadow-md transition hover:bg-[#514536] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[250px]"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Submit Custom Request
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <p className="mt-4 max-w-2xl text-xs leading-6 text-[#A09585]">
                  Your request will be reviewed by our team. We will inform
                  you whether we can create your desired jewellery.
                </p>
              </div>
            </div>
          </form>
        )}

        {/* MY REQUESTS */}
        {activeTab === "requests" && (
          <section className="custom-requests-form mx-auto w-full max-w-4xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A78651]">
                  Your Submissions
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#30271E] sm:text-3xl">
                  My Custom Requests
                </h2>

                <p className="mt-2 text-sm text-[#958878]">
                  Track the status of your jewellery requests.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchRequests}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-[#EAE5DC] bg-white px-4 py-3 text-sm text-[#655846] hover:border-[#A78651] disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {loading ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-[#EAE5DC] bg-white text-[#A78651]">
                <LoaderCircle size={32} className="animate-spin" />
                <p className="text-sm text-[#958878]">
                  Loading your requests...
                </p>
              </div>
            ) : requests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DCD3C5] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F2EBDD] text-[#A78651]">
                  <FileText size={29} />
                </div>

                <h3 className="mt-5 font-serif text-2xl text-[#30271E]">
                  No Custom Requests Yet
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#958878]">
                  Have a jewellery idea? Submit your first custom request
                  and let our team review it.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab("submit")}
                  className="mt-6 rounded-xl bg-[#30271E] px-6 py-3 text-sm font-medium text-white hover:bg-[#514536]"
                >
                  Create Request
                </button>
              </div>
            ) : (
              requests.map((request) => (
                <article
                  key={request._id}
                  className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#F0ECE5] bg-[#FCFBF9] p-6 sm:flex-row sm:items-center sm:px-7">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A78651]">
                        Custom Request
                      </p>

                      <h3 className="mt-2 font-serif text-2xl text-[#30271E]">
                        {request.jewelleryType}
                      </h3>

                      <p className="mt-2 flex items-center gap-2 text-xs text-[#958878]">
                        <CalendarDays size={14} />
                        Submitted {formatDate(request.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                        statusStyle[request.status] || statusStyle.PENDING
                      }`}
                    >
                      {getStatusIcon(request.status)}
                      {request.status || "PENDING"}
                    </span>
                  </div>

                  <div className="space-y-6 p-6 sm:p-7">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#A09585]">
                        Description
                      </p>

                      <p className="whitespace-pre-wrap text-sm leading-7 text-[#655846]">
                        {request.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                        ["Metal", request.metalType || "Not specified"],
                        ["Purity", request.purity || "Not specified"],
                        ["Gemstone", request.gemstone || "Not specified"],
                        [
                          "Budget",
                          request.budget != null
                            ? formatCurrency(request.budget)
                            : "Not specified",
                        ],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-[#EEE9E0] bg-[#FCFBF8] p-4"
                        >
                          <p className="text-xs text-[#A09585]">
                            {label}
                          </p>

                          <p className="mt-2 break-words text-sm font-medium text-[#514536]">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {request.referenceImage?.url && (
                      <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#A09585]">
                          Reference Image
                        </p>

                        <a
                          href={request.referenceImage.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={request.referenceImage.url}
                            alt="Jewellery reference"
                            className="max-h-56 rounded-xl border border-[#EAE5DC] object-contain"
                          />
                        </a>
                      </div>
                    )}

                    {/* ADMIN RESPONSE */}
                    <div className="rounded-xl border border-[#EAE5DC] bg-[#FCFBF9] p-5 sm:p-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A78651]">
                        Admin Response
                      </p>

                      {request.status === "PENDING" ? (
                        <div className="mt-4 flex items-start gap-3">
                          <Clock
                            size={20}
                            className="mt-0.5 shrink-0 text-amber-600"
                          />

                          <p className="text-sm leading-7 text-[#958878]">
                            Your request is under review. Our team will
                            update you once a decision has been made.
                          </p>
                        </div>
                      ) : (
                        <div className="mt-4 flex items-start gap-3">
                          {request.status === "ACCEPTED" ? (
                            <CheckCircle2
                              size={20}
                              className="mt-0.5 shrink-0 text-green-600"
                            />
                          ) : (
                            <XCircle
                              size={20}
                              className="mt-0.5 shrink-0 text-red-500"
                            />
                          )}

                          <div>
                            <p className="text-sm font-semibold text-[#514536]">
                              {request.status === "ACCEPTED"
                                ? "Good news! We can make your jewellery."
                                : "Unfortunately, we cannot make this design."}
                            </p>

                            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[#655846]">
                              {request.adminResponse ||
                                "No additional message provided."}
                            </p>

                            {request.reviewedAt && (
                              <p className="mt-3 text-xs text-[#A09585]">
                                Reviewed on {formatDate(request.reviewedAt)}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {/* FOOTER NOTE */}
        <div className="mx-auto mt-14 max-w-4xl border-t border-[#EAE5DC] pt-7 text-center">
          <p className="font-serif text-lg tracking-[0.15em] text-[#A78651]">
            JEWELCRAFT
          </p>

          <p className="mt-2 text-xs text-[#A09585]">
            Your Jewellery, Your Design
          </p>

          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-2 text-xs text-[#817565] hover:text-[#A78651]"
          >
            Back to Store
            <ArrowRight size={13} />
          </Link>
        </div>
      </main>
    </div>
  );
}

export default CustomRequests;
