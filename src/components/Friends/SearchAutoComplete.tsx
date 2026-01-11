import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box,
  IconButton,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import { useNavigate } from "react-router-dom";

type Props = {
  onSearchResults: (results: any[]) => void;
};

export default function SearchAutocomplete({ onSearchResults }: Props) {
  const [inputValue, setInputValue] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // dropdown suggestions
  const [results, setResults] = useState<any[]>([]);

  const navigate = useNavigate();

  const fetchUsers = async (text: string) => {
    if (!text.trim()) return [];

    const { data, error } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, email, avatar")
      .or(
        `first_name.ilike.%${text}%,last_name.ilike.%${text}%,email.ilike.%${text}%`
      );

    if (error) {
      console.error(error);
      return [];
    }

    return data || [];
  };

  const handleSearchClick = async () => {
    if (!inputValue.trim()) return;

    setLoading(true);
    const data = await fetchUsers(inputValue);
    setLoading(false);

    onSearchResults(data);
    setOpen(false);
  };

  useEffect(() => {
    if (!inputValue.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      const data = await fetchUsers(inputValue);
      setLoading(false);

      setResults(data);
      setOpen(true);
    }, 300);

    return () => clearTimeout(timeout);
  }, [inputValue]);

  return (
    <>
      <Autocomplete
        open={open}
        options={results}
        loading={loading}
        inputValue={inputValue}

        onInputChange={(_, value) => setInputValue(value)}

        onChange={(_, value) => {
          if (!value) return;

          setOpen(false);
          navigate(`/user_profile/${value.id}`);
        }}

        onOpen={() => {
          if (inputValue.trim()) setOpen(true);
        }}
        onClose={() => setOpen(false)}

        filterOptions={(x) => x}

        getOptionLabel={(option) =>
          `${option.first_name} ${option.last_name}`
        }

        sx={{ width: 320 }}

        renderInput={(params) => (
          <TextField
            {...params}
            label="Search people"
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {loading && <CircularProgress size={18} />}

                  <IconButton
                    size="small"
                    onClick={handleSearchClick}
                    disabled={!inputValue.trim()}
                  >
                    <SearchIcon />
                  </IconButton>

                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}

        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            <img
              src={option.avatar}
              width={32}
              height={32}
              style={{ borderRadius: "50%", marginRight: 8 }}
            />
            <Box>
              <Box>
                {option.first_name} {option.last_name}
              </Box>
              <small style={{ opacity: 0.7 }}>{option.email}</small>
            </Box>
          </li>
        )}
      />

      {/* ----------------------------------------
         Example: render FULL search results
      ---------------------------------------- */}
      {/* {searchResults.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <strong>Search results:</strong>
          {searchResults.map((user) => (
            <Box key={user.id}>
              {user.first_name} {user.last_name}
            </Box>
          ))}
        </Box>
      )} */}
    </>
  );
}
