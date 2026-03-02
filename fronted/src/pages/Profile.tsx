import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Profile() {
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("personal");
  const [loading, setLoading] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("PENDING");
  const [age, setAge] = useState<number | null>(null);

  const [profile, setProfile] = useState<any>({
    father_name: "",
    mother_name: "",
    dob: "",
    gender: "",
    category: "",
    aadhaar_number: "",
    address: "",
    state: "",
    district: "",
    pincode: "",
  });

  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any>(null);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [docFiles, setDocFiles] = useState<any>({});
  const [allJobs, setAllJobs] = useState<any[]>([]);
const [aiMatches, setAiMatches] = useState<any[]>([]);
const [verifiedAt, setVerifiedAt] = useState<string | null>(null);
const [verifiedBy, setVerifiedBy] = useState<string | null>(null);

  useEffect(() => {
  fetchProfile();

  fetch(`${API}/api/jobs`)
    .then((res) => res.json())
    .then((data) => {
      if (Array.isArray(data)) setAllJobs(data);
    });
}, []);

  // ===============================
  // FETCH PROFILE
  // ===============================
  const fetchProfile = async () => {
    const res = await fetch(`${API}/api/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (data.personal) {
      setProfile(data.personal);

      if (data.personal.dob) {
        setAge(calculateAge(data.personal.dob));
      }
    }
    setEducation(Array.isArray(data.education) ? data.education : []);
setExperience(Array.isArray(data.experience) ? data.experience : []);
    setDocuments(data || null);
    setVerificationStatus(data.verification_status || "PENDING");
setVerifiedAt(data.verified_at || null);
setVerifiedBy(data.verified_by || null);
  };

  // ===============================
  // AGE CALCULATION
  // ===============================
  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();

    let years = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      years--;
    }

    return years;
  };

  // ===============================
  // PROFILE COMPLETION %
  // ===============================
  const calculateCompletion = () => {
    let fields = Object.values(profile).filter((v) => v && v !== "").length;
    let extra = 0;

    if (education.length > 0) extra++;
    if (experience.length > 0) extra++;
    if (documents) extra++;

    const totalPossible = 13;
    return Math.min(Math.round(((fields + extra) / totalPossible) * 100), 100);
  };

  const completion = calculateCompletion();
  useEffect(() => {
  if (!profile.state || education.length === 0) {
    setAiMatches([]);
    return;
  }

  const userQualifications = education.map(
    (e) => e.qualification?.toLowerCase().trim() || ""
  );

  const stateLower = profile.state?.toLowerCase().trim();

  const matches = allJobs
    .filter((job) => {
      const jobQualification =
        job.qualification_required?.toLowerCase().trim() || "";

      const stateMatch =
        job.state_name?.toLowerCase().trim() === stateLower;

      const qualificationMatch = userQualifications.some((q) =>
        jobQualification.includes(q) || q.includes(jobQualification)
      );

      return stateMatch && qualificationMatch;
    })
    .slice(0, 3);

  setAiMatches(matches);
}, [profile.state, education, allJobs]);

  // ===============================
  // SAVE PERSONAL INFO
  // ===============================
  const savePersonal = async () => {
    if (!profile.father_name || !profile.dob || !profile.gender) {
      alert("Father Name, DOB and Gender are mandatory");
      return;
    }

    setLoading(true);

    await fetch(`${API}/api/profile/personal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profile),
    });

    setLoading(false);
    alert("Personal Information Saved");
  };

  // ===============================
  // PHOTO UPLOAD
  // ===============================
  const uploadPhoto = async () => {
    if (!photoFile) return;

    const formData = new FormData();
    formData.append("photo", photoFile);

    await fetch(`${API}/api/profile/photo`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    alert("Photo Uploaded");
    fetchProfile();
  };

  // ===============================
  // DOCUMENT UPLOAD
  // ===============================
  const uploadDocuments = async () => {
    const formData = new FormData();

    Object.keys(docFiles).forEach((key) => {
      formData.append(key, docFiles[key]);
    });

    await fetch(`${API}/api/profile/documents`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    alert("Documents Uploaded");
    fetchProfile();
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/30">
      <Navbar />

      <main className="flex-1 container py-10 max-w-5xl">

        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            My Profile
            {verificationStatus === "VERIFIED" && (
  <span className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full font-medium">
    ✔ Government Verified
  </span>
)}

{verificationStatus === "REJECTED" && (
  <span className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-full font-medium">
    ✖ Verification Rejected
  </span>
)}

{verificationStatus === "PENDING" && (
  <span className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full font-medium">
    ⏳ Verification Pending
  </span>
)}
          </h1>
          {verificationStatus === "VERIFIED" && (
  <p className="text-sm text-green-600 mt-2">
    Your profile has been verified. Editing is disabled for security reasons.
  </p>
)}
{verificationStatus === "VERIFIED" && verifiedAt && (
  <p className="text-sm text-green-700 mt-1">
    Verified on {new Date(verifiedAt).toLocaleDateString()} 
    {verifiedBy && <> by {verifiedBy}</>}
  </p>
)}

          <div className="mt-4">
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
  <motion.div
    className="h-3 bg-gradient-to-r from-green-400 to-green-600 rounded-full"
    initial={{ width: 0 }}
    animate={{ width: `${completion}%` }}
    transition={{ duration: 0.6 }}
  />
</div>
            <p className="text-sm mt-2 text-muted-foreground">
              Profile Completion: {completion}%
               </p>
              {completion < 60 && (
  <p className="text-sm text-red-500 mt-2">
    Complete your profile to unlock better AI job recommendations.
  </p>
)}
           
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-6 border-b mb-8">
          {["personal", "education", "experience", "documents"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 capitalize ${
                activeTab === tab
                  ? "border-b-2 border-primary font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">

  {/* PERSONAL */}
  {/* PERSONAL */}
{activeTab === "personal" && (
  <motion.div
    key="personal"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="mt-6"
  >
    <div className="bg-white rounded-xl border p-6 shadow-sm">

      <h2 className="text-lg font-semibold mb-6">
        Personal Information
      </h2>

      <div className="grid md:grid-cols-2 gap-4">

        <input
          placeholder="Father Name *"
          className="border p-3 rounded-lg"
          value={profile.father_name || ""}
          onChange={(e) =>
            setProfile({ ...profile, father_name: e.target.value })
          }
        />

        <input
          placeholder="Mother Name"
          className="border p-3 rounded-lg"
          value={profile.mother_name || ""}
          onChange={(e) =>
            setProfile({ ...profile, mother_name: e.target.value })
          }
        />

        <input
          type="date"
          className="border p-3 rounded-lg"
          value={profile.dob || ""}
          onChange={(e) => {
            setProfile({ ...profile, dob: e.target.value });
            setAge(calculateAge(e.target.value));
          }}
        />

        <select
          className="border p-3 rounded-lg"
          value={profile.gender || ""}
          onChange={(e) =>
            setProfile({ ...profile, gender: e.target.value })
          }
        >
          <option value="">Select Gender *</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <input
          placeholder="Category"
          className="border p-3 rounded-lg"
          value={profile.category || ""}
          onChange={(e) =>
            setProfile({ ...profile, category: e.target.value })
          }
        />

        <input
          placeholder="Aadhaar Number"
          className="border p-3 rounded-lg"
          value={profile.aadhaar_number || ""}
          disabled={verificationStatus === "VERIFIED"}
          onChange={(e) =>
            setProfile({ ...profile, aadhaar_number: e.target.value })
          }
        />

        <input
          placeholder="State"
          className="border p-3 rounded-lg"
          value={profile.state || ""}
          onChange={(e) =>
            setProfile({ ...profile, state: e.target.value })
          }
        />

        <input
          placeholder="District"
          className="border p-3 rounded-lg"
          value={profile.district || ""}
          onChange={(e) =>
            setProfile({ ...profile, district: e.target.value })
          }
        />

        <input
          placeholder="Pincode"
          className="border p-3 rounded-lg"
          value={profile.pincode || ""}
          onChange={(e) =>
            setProfile({ ...profile, pincode: e.target.value })
          }
        />

        <textarea
          placeholder="Address"
          className="border p-3 rounded-lg md:col-span-2"
          value={profile.address || ""}
          onChange={(e) =>
            setProfile({ ...profile, address: e.target.value })
          }
        />
      </div>

      {/* Age Display */}
      {age !== null && (
        <p className="mt-4 text-sm text-muted-foreground">
          Age: {age} years
        </p>
      )}

      <Button
  className="mt-6"
  onClick={savePersonal}
  disabled={verificationStatus === "VERIFIED"}
>
  {verificationStatus === "VERIFIED"
    ? "Profile Locked (Verified)"
    : "Save Personal Information"}
</Button>

    </div>
  </motion.div>
)}

  {/* EDUCATION */}
  {/* EDUCATION */}
{activeTab === "education" && (
  <motion.div
    key="education"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="mt-6"
  >
    {/* Add Education Form */}
    <div className="bg-white rounded-xl border p-6 shadow-sm mb-8">
      <h2 className="text-lg font-semibold mb-4">Add Education</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <input
          placeholder="Qualification *"
          className="border p-3 rounded-lg"
          value={profile.newQualification || ""}
          onChange={(e) =>
            setProfile({ ...profile, newQualification: e.target.value })
          }
        />

        <input
          placeholder="Board / University *"
          className="border p-3 rounded-lg"
          value={profile.newUniversity || ""}
          onChange={(e) =>
            setProfile({ ...profile, newUniversity: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Year of Passing *"
          className="border p-3 rounded-lg"
          value={profile.newYear || ""}
          onChange={(e) =>
            setProfile({ ...profile, newYear: e.target.value })
          }
        />

        <input
          placeholder="Percentage"
          className="border p-3 rounded-lg"
          value={profile.newPercentage || ""}
          onChange={(e) =>
            setProfile({ ...profile, newPercentage: e.target.value })
          }
        />

        <input
          placeholder="Stream"
          className="border p-3 rounded-lg md:col-span-2"
          value={profile.newStream || ""}
          onChange={(e) =>
            setProfile({ ...profile, newStream: e.target.value })
          }
        />
      </div>

      <Button
  className="mt-4"
  disabled={verificationStatus === "VERIFIED"}
  onClick={async () => {
          if (!profile.newQualification || !profile.newUniversity || !profile.newYear) {
            alert("Qualification, University and Year are mandatory");
            return;
          }

          await fetch(`${API}/api/profile/education`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              qualification: profile.newQualification,
              board_university: profile.newUniversity,
              year_of_passing: profile.newYear,
              percentage: profile.newPercentage,
              stream: profile.newStream,
            }),
          });

          setProfile({
            ...profile,
            newQualification: "",
            newUniversity: "",
            newYear: "",
            newPercentage: "",
            newStream: "",
          });

          fetchProfile();
        }}
      >
        Add Education
      </Button>
    </div>

    {/* Education List */}
    <div>
      <h2 className="text-lg font-semibold mb-4">Your Education Records</h2>

      {education.length === 0 && (
        <p className="text-muted-foreground">
          No education records found.
        </p>
      )}

      {education.map((edu) => (
        <div
          key={edu.id}
          className="bg-white rounded-xl border p-5 mb-4 shadow-sm flex justify-between items-center"
        >
          <div>
            <p className="font-semibold text-base">
              {edu.qualification}
            </p>
            <p className="text-sm text-muted-foreground">
              {edu.board_university}
            </p>
            <p className="text-sm text-muted-foreground">
              Year: {edu.year_of_passing} | {edu.percentage || "N/A"}
            </p>
          </div>

          <Button
  variant="destructive"
  size="sm"
  disabled={verificationStatus === "VERIFIED"}
            onClick={async () => {
              await fetch(`${API}/api/profile/education/${edu.id}`, {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
              fetchProfile();
            }}
          >
            Delete
          </Button>
        </div>
      ))}
    </div>
  </motion.div>
)}

  {/* EXPERIENCE */}
  {/* EXPERIENCE */}
{activeTab === "experience" && (
  <motion.div
    key="experience"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="mt-6"
  >
    {/* Add Experience Form */}
    <div className="bg-white rounded-xl border p-6 shadow-sm mb-8">
      <h2 className="text-lg font-semibold mb-4">Add Experience</h2>

      <div className="grid md:grid-cols-2 gap-4">
        <input
          placeholder="Organization *"
          className="border p-3 rounded-lg"
          value={profile.newOrg || ""}
          onChange={(e) =>
            setProfile({ ...profile, newOrg: e.target.value })
          }
        />

        <input
          placeholder="Role *"
          className="border p-3 rounded-lg"
          value={profile.newRole || ""}
          onChange={(e) =>
            setProfile({ ...profile, newRole: e.target.value })
          }
        />

        <input
          type="date"
          className="border p-3 rounded-lg"
          value={profile.newStart || ""}
          onChange={(e) =>
            setProfile({ ...profile, newStart: e.target.value })
          }
        />

        <input
          type="date"
          className="border p-3 rounded-lg"
          value={profile.newEnd || ""}
          onChange={(e) =>
            setProfile({ ...profile, newEnd: e.target.value })
          }
        />

        <textarea
          placeholder="Description"
          className="border p-3 rounded-lg md:col-span-2"
          value={profile.newDesc || ""}
          onChange={(e) =>
            setProfile({ ...profile, newDesc: e.target.value })
          }
        />
      </div>

      <Button
        className="mt-4"
          disabled={verificationStatus === "VERIFIED"}

        onClick={async () => {
          if (!profile.newOrg || !profile.newRole || !profile.newStart) {
            alert("Organization, Role and Start Date are mandatory");
            return;
          }

          await fetch(`${API}/api/profile/experience`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              organization: profile.newOrg,
              role: profile.newRole,
              start_date: profile.newStart,
              end_date: profile.newEnd,
              description: profile.newDesc,
            }),
          });

          setProfile({
            ...profile,
            newOrg: "",
            newRole: "",
            newStart: "",
            newEnd: "",
            newDesc: "",
          });

          fetchProfile();
        }}
      >
        Add Experience
      </Button>
    </div>

    {/* Experience List */}
    <div>
      <h2 className="text-lg font-semibold mb-4">Your Experience Records</h2>

      {experience.length === 0 && (
        <p className="text-muted-foreground">
          No experience records found.
        </p>
      )}

      {experience.map((exp) => (
        <div
          key={exp.id}
          className="bg-white rounded-xl border p-5 mb-4 shadow-sm flex justify-between items-center"
        >
          <div>
            <p className="font-semibold text-base">
              {exp.organization}
            </p>
            <p className="text-sm text-muted-foreground">
              {exp.role}
            </p>
            <p className="text-sm text-muted-foreground">
              {exp.start_date} - {exp.end_date || "Present"}
            </p>
          </div>

          <Button
  variant="destructive"
  size="sm"
  disabled={verificationStatus === "VERIFIED"}
            onClick={async () => {
              await fetch(`${API}/api/profile/experience/${exp.id}`, {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
              fetchProfile();
            }}
          >
            Delete
          </Button>
        </div>
      ))}
    </div>
  </motion.div>
)}

  {/* DOCUMENTS */}
  {/* DOCUMENTS */}
{activeTab === "documents" && (
  <motion.div
    key="documents"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="mt-6"
  >
    <div className="bg-white rounded-xl border p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-6">
        Government Document Upload
      </h2>

      {/* Document Grid */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* Aadhaar */}
        <div className="border rounded-lg p-4">
          <p className="font-medium mb-2">Aadhaar Card *</p>
          {documents?.aadhaar_doc ? (
            <div className="flex justify-between items-center">
              <a
                href={`${API}/${documents.aadhaar_doc}`}
                target="_blank"
                className="text-blue-600 text-sm underline"
              >
                View Uploaded
              </a>
              <span className="text-green-600 text-xs font-medium">
                Uploaded ✔
              </span>
            </div>
          ) : (
            <p className="text-xs text-red-500 mb-2">
              Not uploaded
            </p>
          )}

          <input
            type="file"
            className="mt-2 text-sm"
            disabled={verificationStatus === "VERIFIED"}
            onChange={(e) =>
              setDocFiles({
                ...docFiles,
                aadhaar_doc: e.target.files?.[0],
              })
            }
          />
        </div>

        {/* Caste Certificate */}
        <div className="border rounded-lg p-4">
          <p className="font-medium mb-2">Caste Certificate</p>
          {documents?.caste_certificate ? (
            <div className="flex justify-between items-center">
              <a
                href={`${API}/${documents.caste_certificate}`}
                target="_blank"
                className="text-blue-600 text-sm underline"
              >
                View Uploaded
              </a>
              <span className="text-green-600 text-xs font-medium">
                Uploaded ✔
              </span>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mb-2">
              Optional
            </p>
          )}

          <input
            type="file"
            className="mt-2 text-sm"
            disabled={verificationStatus === "VERIFIED"}
            onChange={(e) =>
              setDocFiles({
                ...docFiles,
                caste_certificate: e.target.files?.[0],
              })
            }
          />
        </div>

        {/* Disability Certificate */}
        <div className="border rounded-lg p-4">
          <p className="font-medium mb-2">Disability Certificate</p>
          {documents?.disability_certificate ? (
            <div className="flex justify-between items-center">
              <a
                href={`${API}/${documents.disability_certificate}`}
                target="_blank"
                className="text-blue-600 text-sm underline"
              >
                View Uploaded
              </a>
              <span className="text-green-600 text-xs font-medium">
                Uploaded ✔
              </span>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground mb-2">
              Optional
            </p>
          )}

          <input
            type="file"
            className="mt-2 text-sm"
            disabled={verificationStatus === "VERIFIED"}
            onChange={(e) =>
              setDocFiles({
                ...docFiles,
                disability_certificate: e.target.files?.[0],
              })
            }
          />
        </div>

        {/* Signature */}
        <div className="border rounded-lg p-4">
          <p className="font-medium mb-2">Digital Signature *</p>
          {documents?.signature ? (
            <div className="flex justify-between items-center">
              <a
                href={`${API}/${documents.signature}`}
                target="_blank"
                className="text-blue-600 text-sm underline"
              >
                View Uploaded
              </a>
              <span className="text-green-600 text-xs font-medium">
                Uploaded ✔
              </span>
            </div>
          ) : (
            <p className="text-xs text-red-500 mb-2">
              Not uploaded
            </p>
          )}

          <input
            type="file"
            className="mt-2 text-sm"
            disabled={verificationStatus === "VERIFIED"}
            onChange={(e) =>
              setDocFiles({
                ...docFiles,
                signature: e.target.files?.[0],
              })
            }
          />
        </div>
      </div>

      {/* Upload Button */}
      <Button
        className="mt-6"
          disabled={verificationStatus === "VERIFIED"}

        onClick={async () => {
          if (!docFiles.aadhaar_doc && !documents?.aadhaar_doc) {
            alert("Aadhaar Card is mandatory");
            return;
          }

          if (!docFiles.signature && !documents?.signature) {
            alert("Signature is mandatory");
            return;
          }

          const formData = new FormData();
          Object.keys(docFiles).forEach((key) => {
            formData.append(key, docFiles[key]);
          });

          await fetch(`${API}/api/profile/upload-documents`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          });

          alert("Documents uploaded successfully");
          setDocFiles({});
          fetchProfile();
        }}
      >
        {verificationStatus === "VERIFIED"
  ? "Documents Locked (Verified)"
  : "Save Documents"}
      </Button>
    </div>
  </motion.div>
)}  

</AnimatePresence>
{aiMatches.length > 0 && (
  <div className="mt-16">
    <h2 className="text-xl font-semibold mb-4">
      🎯 Jobs Matching Your Profile
    </h2>

    <div className="grid md:grid-cols-2 gap-4">
      {aiMatches.map((job) => (
        <div
          key={job.id}
          className="border rounded-xl p-4 bg-white shadow-sm"
        >
          <h3 className="font-semibold">{job.title}</h3>
          <p className="text-sm text-muted-foreground">
            {job.organization}
          </p>
        </div>
      ))}
    </div>
  </div>
)}
{profile.state && education.length > 0 && aiMatches.length === 0 && (
  <p className="text-sm text-muted-foreground mt-6">
    No strong matches found. Try adding more qualifications or updating your state.
  </p>
)}
      </main>

      <Footer />
    </div>
  );
}