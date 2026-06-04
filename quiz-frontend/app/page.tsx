"use client";
import { useState } from "react";

export default function Home() {
  const [studentId, setStudentId] = useState("");
  const [answers, setAnswers] = useState({
    soal_1: "", soal_2: "", soal_3: "", soal_4: "", soal_5: ""
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [resultDetails, setResultDetails] = useState<any>(null);

  const handleAnswerChange = (soalKey: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [soalKey]: value }));
  };

  const pollResult = async (submissionId: number) => {
    try {
      const res = await fetch(`/api/result/${submissionId}`);

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.warn("Server belum siap / mengembalikan HTML. Mencoba lagi...");
        setTimeout(() => pollResult(submissionId), 1500);
        return;
      }

      const data = await res.json();

      if (res.ok && data.status === 'graded') {
        setFinalScore(data.score);
        setResultDetails(data.details);
        setLoading(false);
        setMessage("✅ Nilai berhasil keluar!");
      } else {
        setTimeout(() => pollResult(submissionId), 1000);
      }
    } catch (e) {
      console.error("Koneksi gagal, mencoba ulang:", e);
      setTimeout(() => pollResult(submissionId), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("Sedang mengirim dan mengoreksi jawaban...");
    setFinalScore(null);
    setResultDetails(null);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: studentId, answers: answers }),
      });

      const data = await response.json();

      if (response.ok) {
        pollResult(data.submission_id);
      } else {
        setMessage(`❌ Gagal: ${data.error}`);
        setLoading(false);
      }
    } catch (error) {
      setMessage("❌ Kesalahan jaringan.");
      setLoading(false);
    }
  };

  const getInputColor = (soalKey: string) => {
    if (!resultDetails) return "border-gray-200 bg-white text-gray-800 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10";
    return resultDetails[soalKey] 
      ? "border-green-500 bg-green-50 text-green-700 font-bold" 
      : "border-red-500 bg-red-50 text-red-700 font-bold";
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6 text-gray-800 font-sans selection:bg-blue-200 selection:text-blue-900">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] border border-gray-100 p-8 sm:p-10 relative overflow-hidden">
        
        {/* Dekorasi Atas */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600"></div>

        <div className="text-center mb-8 mt-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Portal Ujian
          </h1>
          <p className="text-sm text-gray-500 mt-1.5 font-medium">Evaluasi Matematika Otomatis</p>
        </div>

        {/* TAMPILAN SKOR AKHIR */}
        {finalScore !== null && (
          <div className="mb-8 bg-blue-50/80 border border-blue-100/80 p-6 rounded-2xl text-center">
            <p className="text-[11px] uppercase tracking-[0.15em] font-bold text-blue-600 mb-2">Skor Akhir Anda</p>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-6xl font-black text-blue-900 tracking-tighter tabular-nums leading-none">
                {finalScore}
              </span>
              <span className="text-2xl text-blue-400 font-semibold">/100</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">ID Mahasiswa</label>
            <input
              type="text" required placeholder="Contoh: MHS-001" value={studentId} readOnly={loading}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-3.5 border border-gray-200 rounded-xl outline-none text-gray-800 bg-gray-50/50 placeholder-gray-400 transition-all duration-300 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 focus:bg-white"
            />
          </div>

          <div className="pt-2">
            <h2 className="text-[11px] font-bold text-gray-500 mb-4 uppercase tracking-widest ml-1 flex items-center gap-2">
              Bagian Soal
              <div className="flex-1 h-px bg-gray-100 ml-2"></div>
            </h2>
            
            <div className="space-y-3">
              {[
                { id: "soal_1", q: "1 + 3" },
                { id: "soal_2", q: "2 + 5" },
                { id: "soal_3", q: "4 - 1" },
                { id: "soal_4", q: "7 - 2" },
                { id: "soal_5", q: "1 + 1" }
              ].map((soal, index) => (
                <div key={soal.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-white hover:border-gray-200 transition-colors duration-200 shadow-sm shadow-gray-50/50">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-xs font-bold">
                      {index + 1}
                    </span>
                    <span className="font-semibold text-gray-700 text-base">
                      {soal.q} =
                    </span>
                  </div>
                  <input 
                    type="number" 
                    required 
                    value={answers[soal.id as keyof typeof answers]} 
                    readOnly={loading || finalScore !== null} 
                    onChange={(e) => handleAnswerChange(soal.id, e.target.value)} 
                    // Menambahkan class untuk menghilangkan panah atas/bawah pada input number
                    className={`w-20 px-3 py-2 border rounded-lg text-center font-semibold text-lg outline-none transition-all duration-300 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${getInputColor(soal.id)}`} 
                  />
                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading || finalScore !== null}
            className={`relative w-full py-4 mt-4 rounded-xl text-white font-bold text-sm tracking-wide transition-all duration-300 ${
              loading || finalScore !== null 
                ? "bg-gray-200 text-gray-400 cursor-not-allowed" 
                : "bg-blue-600 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20 active:scale-[0.98]"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Mengkoreksi...
                </>
              ) : (finalScore !== null ? "Ujian Selesai" : "Kumpulkan Jawaban")}
            </div>
          </button>
        </form>

        {message && (
          <div className={`mt-5 p-4 rounded-xl text-sm text-center font-semibold transition-all duration-500 ${
            message.includes("✅") 
              ? "bg-green-50 text-green-600 border border-green-100" 
              : message.includes("❌")
                ? "bg-red-50 text-red-600 border border-red-100"
                : "bg-blue-50 text-blue-600 border border-blue-100 animate-pulse"
          }`}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
}