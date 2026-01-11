import { useEffect, useState } from "react";
import { fetchUsers } from "../../api/postsApis";
import {
    Box,
    Button,
    Chip,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Dialog,
    DialogTitle,
    DialogContent,
    TextField,
    Typography,
} from "@mui/material";

type Friend = {
    id: number;
    name: string;
};

const FriendTagger = ({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState("");
    const [selectedFriends, setSelectedFriends] = useState<Friend[]>([]);
    const [friendsList, setFriendsList] = useState([]);

    const fetchUsersList = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await fetchUsers();
            setFriendsList(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const filteredFriends = friendsList.filter(
        (f) =>
            f.first_name.toLowerCase().includes(search.toLowerCase()) &&
            !selectedFriends.find((sf) => sf.id === f.id)
    );

    const handleSelectFriend = (friend: Friend) => {
        setSelectedFriends([...selectedFriends, friend]);
        setSearch("");
    };

    const handleRemoveFriend = (id: number) => {
        setSelectedFriends(selectedFriends.filter((f) => f.id !== id));
    };

    useEffect(() => {
        fetchUsersList();
    }, []);

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Tag Friends</DialogTitle>
            <DialogContent>
                <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    <TextField
                        fullWidth
                        placeholder="Search friends..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <Button variant="contained" onClick={onClose}>
                        Done
                    </Button>
                </Box>

                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
                    {selectedFriends.map((friend) => (
                        <Chip
                            key={friend.id}
                            label={friend.name}
                            onDelete={() => handleRemoveFriend(friend.id)}
                        />
                    ))}
                </Box>

                <List sx={{ maxHeight: 200, overflowY: "auto" }}>
                    {filteredFriends.map((friend) => (
                        <ListItem key={friend.id} disablePadding>
                            <ListItemButton onClick={() => handleSelectFriend(friend)}>
                                <ListItemText primary={friend.first_name} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                    {filteredFriends.length === 0 && (
                        <Typography
                            variant="body2"
                            sx={{ textAlign: "center", mt: 1, color: "gray" }}
                        >
                            No friends found
                        </Typography>
                    )}
                </List>
            </DialogContent>
        </Dialog>
    );
};
export default FriendTagger;