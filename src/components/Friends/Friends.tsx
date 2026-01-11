import { Box, Tab } from "@mui/material";
import * as React from "react";
import TabContext from "@mui/lab/TabContext";
import TabList from "@mui/lab/TabList";
import TabPanel from "@mui/lab/TabPanel";
import FindFriends from "./FindFriends";
import FriendCard from "./FriendCard";
import FriendRequestCard from "./FriendRequestCard";

const x = Array.from({ length: 100 }, (_, i) => i + 1);

const Friends = () => {
    const [value, setValue] = React.useState("1");

    const handleChange = (event: React.SyntheticEvent, newValue: string) => {
        setValue(newValue);
    };

    React.useEffect(() => {
        document.body.style.overflowY = "hidden";
        document.documentElement.style.overflowY = "hidden";

        return () => {
            document.body.style.overflowY = "";
            document.documentElement.style.overflowY = "";
        };
    }, []);

    return (
        <Box
            sx={{
                width: "100%",
                height: "80vh",
                overflowY: "hidden",
                display: "flex",
                flexDirection: "column",
            }}
        >
            <TabContext value={value}>
                <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                    <TabList onChange={handleChange} aria-label="friends tabs">
                        <Tab label="Find Friends" value="1" />
                        <Tab label="Friend Requests" value="2" />
                        <Tab label="All Friends" value="3" />
                        <Tab label="Favorites" value="4" />
                    </TabList>
                </Box>

                <TabPanel
                    value="1"
                    sx={{
                        p: 0,
                        flexGrow: 1,
                        height: "100%",
                        overflowY: "hidden",
                    }}
                >
                    <FindFriends />
                </TabPanel>

                <TabPanel
                    value="2"
                    sx={{
                        p: 2,
                        flexGrow: 1,

                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                        gap: 2,

                        overflowY: 'auto',

                        /* Firefox */
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#888 transparent',

                        /* Chrome / Edge / Safari */
                        '&::-webkit-scrollbar': {
                            width: '8px',
                        },
                        '&::-webkit-scrollbar-track': {
                            background: 'transparent',
                        },
                        '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#888',
                            borderRadius: '8px',
                        },
                        '&::-webkit-scrollbar-thumb:hover': {
                            backgroundColor: '#555',
                        },
                    }}
                >
                    {x.map((id) => (
                        <FriendRequestCard key={id} full_name="Hank Moody" />
                    ))}
                </TabPanel>

                <TabPanel
                    value="3"
                    sx={{
                        p: 2,
                        flexGrow: 1,

                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                        gap: 2,

                        overflowY: 'auto',

                        /* Firefox */
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#888 transparent',

                        /* Chrome / Edge / Safari */
                        '&::-webkit-scrollbar': {
                            width: '8px',
                        },
                        '&::-webkit-scrollbar-track': {
                            background: 'transparent',
                        },
                        '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#888',
                            borderRadius: '8px',
                        },
                        '&::-webkit-scrollbar-thumb:hover': {
                            backgroundColor: '#555',
                        },
                    }}
                >
                    {x.map((id) => (
                        <FriendCard key={id} full_name="Hank Moody" />
                    ))}
                </TabPanel>
            </TabContext>
        </Box>
    );
};

export default Friends;
