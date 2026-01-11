import { useEffect, useState } from "react";
import { supabase } from "../../supabase";
import { Box, Divider } from "@mui/material";
import FriendCard from "./FriendCard";
import SearchAutocomplete from "./SearchAutoComplete";
import AdvancedSearchAccordion from "./AdvancedSearchCard";
import { useNavigate } from "react-router-dom";

const x = Array.from({ length: 100 }, (_, i) => i + 1);

const FindFriends = () => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const navigate = useNavigate();

    const handleSearch = async (text: string) => {
        if (!text.trim()) {
            setResults([]);
            return;
        }
        setLoading(true);
        const { data, error } = await supabase
            .from("profiles")
            .select("id, first_name, last_name, email, avatar")
            .or(
                `first_name.ilike.%${text}%,last_name.ilike.%${text}%,email.ilike.%${text}%`
            );
        setLoading(false);
        if (error) {
            console.error(error);
            return;
        }
        setResults(data || []);
    };

    useEffect(() => {
        const t = setTimeout(() => {
            handleSearch(query);
        }, 400);

        return () => clearTimeout(t);
    }, [query]);

    return (
        <Box
            display="flex"
            height="100%"
            overflow="hidden"
        >
            <Box
                flex={1}
                bgcolor="#f5f5f5"
                p={2}
                sx={{
                    height: "100%",
                    overflowY: "auto",
                    overflowX: "hidden",
                }}
            >
                <Box style={{ width: 400 }}>
                    <SearchAutocomplete onSearchResults={setSearchResults} />
                </Box>
                <AdvancedSearchAccordion />
            </Box>

            <Divider orientation="vertical" flexItem />

            <Box
                flex={2}
                p={2}
                sx={{
                    height: "100%",
                    overflowY: "auto",
                    overflowX: "hidden",
                    boxSizing: "border-box",
                }}
            >
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "repeat(2, 1fr)",
                            sm: "repeat(3, 1fr)",
                            md: "repeat(4, 1fr)",
                            lg: "repeat(5, 1fr)",
                        },
                        gap: 2,
                    }}
                >
                    {searchResults.map((friend) => (
                        <FriendCard
                            key={friend.id}
                            full_name={`${friend.first_name} ${friend.last_name}`}
                            onClick={() => navigate(`/user_profile/${friend.id}`)}
                        />
                    ))}
                </Box>
            </Box>
        </Box>
    );
};

export default FindFriends;
