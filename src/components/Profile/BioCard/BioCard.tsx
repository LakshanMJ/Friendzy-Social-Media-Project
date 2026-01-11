import { Box, Card, Divider, TextField, Typography } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import { useEffect, useState } from "react";
import EditableBioLocationRow from "./EditableBioLocationRow";
import EditableBioBirthdayRow from "./EditableBioBirthdayRow";
import EditableBioLanguageRow from "./EditableBioLanguageRow";
import EditableBioGenderRow from "./EditableBioGenderRow";
import EditableBioRelationshipRow from "./EditableBioRelationshipRow";
import EditableBioAboutRow from "./EditableBioAboutRow";
import { supabase } from "../../../supabase";

interface BioState {
  about: string;
  city: string;
  gender: string;
  birthday: string;
  relationship: string;
  languages: string[];
}

type BioCardProps = {
  loggedInUser: any;
  letEdit?: boolean;
};

const genderOptions = [
  "Male",
  "Female",
  "Custom",
  "Prefer not to say",
];

const relationshipOptions = [
  "Single",
  "In a relationship",
  "Engaged",
  "Married",
  "It's complicated",
];

const BioCard = ({ loggedInUser, letEdit }: BioCardProps) => {

  const userId = loggedInUser?.id;
  console.log(userId, 'userIdxxx')
  const [loading, setLoading] = useState(false);
  const [activeEdit, setActiveEdit] = useState<string | null>(null);


  const [bio, setBio] = useState<BioState>({
    about: "",
    city: "",
    gender: "",
    birthday: "",
    relationship: "",
    languages: [],
  });

  const updateUserField = async (userId: string, field: string, value: any) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ [field]: value })
        .eq("id", userId)
        .select();

      if (error) throw error;

      console.log(`${field} updated successfully:`, data);
      return data;
    } catch (err: any) {
      console.error(`Error updating ${field}:`, err.message);
      throw err;
    }
  };

  const fetchUserDetail = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("profiles")
        .select("about, city, gender, birthday, relationship, languages")
        .eq("id", userId)
        .single();

      if (error) {
        if (error.code !== '406') throw error;
        return;
      }

      if (data) {
        setBio({
          about: data.about || "",
          city: data.city || "",
          gender: data.gender || "",
          birthday: data.birthday || "",
          relationship: data.relationship || "",
          languages: data.languages || [],
        });
      }
    } catch (err: any) {
      console.error("Error loading bio:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetail();
  }, [userId]);

  return (
    <Card
      sx={{
        background: "#ffffffff",
        borderRadius: 3,
        p: 2,
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
        maxWidth: 600,
        mx: "auto",
        mt: 2,
      }}
    >
      <Typography sx={{ fontSize: 16, fontWeight: 700 }}>
        About
      </Typography>

      <EditableBioAboutRow
        value={bio.about}
        isEditing={activeEdit === "about"}
        onStartEdit={() => setActiveEdit("about")}
        onClose={() => setActiveEdit(null)}
        onSave={(v) => {
          setBio({ ...bio, about: v });
          updateUserField(userId, "about", v);
          setActiveEdit(null);
        }}
        letEdit={letEdit}
      />

      <Divider sx={{ my: 2 }} />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
        <EditableBioLocationRow
          city={bio.city}
          isEditing={activeEdit === "city"}
          onStartEdit={() => setActiveEdit("city")}
          onClose={() => setActiveEdit(null)}
          onSave={(newCity: any) => {
            setBio({ ...bio, city: newCity });
            updateUserField(userId, "city", newCity);
            setActiveEdit(null);
          }}
          letEdit={letEdit}
        />
        <EditableBioGenderRow
          icon={<PersonIcon fontSize="small" />}
          labelPrefix="Gender: "
          value={bio.gender}
          options={genderOptions}
          isEditing={activeEdit === "gender"}
          onStartEdit={() => setActiveEdit("gender")}
          onClose={() => setActiveEdit(null)}
          onSave={(v) => {
            setBio({ ...bio, gender: v });
            updateUserField(userId, "gender", v);
            setActiveEdit(null);
          }}
          letEdit={letEdit}
        />
        <EditableBioBirthdayRow
          value={bio.birthday}
          isEditing={activeEdit === "birthday"}
          onStartEdit={() => setActiveEdit("birthday")}
          onClose={() => setActiveEdit(null)}
          onSave={(date) => {
            setBio({ ...bio, birthday: date });
            updateUserField(userId, "birthday", date);
            setActiveEdit(null);
          }}
          letEdit={letEdit}
        />
        <EditableBioRelationshipRow
          icon={<PersonIcon fontSize="small" />}
          labelPrefix="Relationship: "
          value={bio.relationship}
          options={relationshipOptions}
          isEditing={activeEdit === "relationship"}
          onStartEdit={() => setActiveEdit("relationship")}
          onClose={() => setActiveEdit(null)}
          onSave={(v) => {
            setBio({ ...bio, relationship: v });
            updateUserField(userId, "relationship", v);
            setActiveEdit(null);
          }}
          letEdit={letEdit}
        />
        <EditableBioLanguageRow
          value={bio.languages}
          isEditing={activeEdit === "languages"}
          onStartEdit={() => setActiveEdit("languages")}
          onClose={() => setActiveEdit(null)}
          onSave={(langs) => {
            setBio({ ...bio, languages: langs });
            updateUserField(userId, "languages", langs);
            setActiveEdit(null);
          }}
          letEdit={letEdit}
        />
      </Box>
    </Card>
  );
};

export default BioCard;

