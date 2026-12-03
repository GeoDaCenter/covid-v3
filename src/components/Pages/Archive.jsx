import React, { useMemo, useState } from "react";
import styled from "styled-components";
import { NavBar, Footer, ContentContainer } from "../../components";
import { Box } from "@mui/system";
import { Grid, Modal } from "@mui/material";
import { ArchiveSidebar } from "../Stories/ArchiveSidebar";
import { useStories } from "../../hooks/useStories";
import { StoryContainer } from "../Stories/StoryContainer";
import { ArchiveBody } from "../Stories/ArchiveBody";
import { useHistory, useLocation } from "react-router-dom";

const ArchivePage = styled.div`
  background: white;
`;

const modalStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "50vw",
    boxShadow: 24,
    maxHeight: "95vh",
    overflowY: "auto",
};

const ArchiveModal = ({ open, onClose, story }) => {
    return (
        <Modal open={open} onClose={() => onClose()}>
            <Box sx={modalStyle}>
                <StoryContainer story={story} />
            </Box>
        </Modal>
    );
};

// Filterable story properties (matches the keys produced by getCounts in useStories)
const FILTER_PROPERTIES = ['theme', 'tags', 'state', 'urbanicity', 'type', 'county'];
const containsProperties = ['tags', 'state'];
const operationFor = (property) =>
    containsProperties.includes(property) ? 'contains' : 'match';

/**
 * Parse filters from a query string. Repeated keys produce multiple filters,
 * e.g. ?theme=Family&tags=masks&tags=schools
 */
const parseFilters = (search) =>
    [...new URLSearchParams(search)]
        .filter(([property]) => FILTER_PROPERTIES.includes(property))
        .map(([property, value]) => ({
            property,
            value,
            operation: operationFor(property),
        }));

const serializeFilters = (filters) =>
    new URLSearchParams(
        filters.map(({ property, value }) => [property, value])
    ).toString();

export default function Archive() {
    // The URL query string is the single source of truth for filters
    const { search } = useLocation();
    const history = useHistory();
    const filters = useMemo(() => parseFilters(search), [search]);

    const [activeStory, setActiveStory] = useState({});
    const {
        stories,
        counts,
        // relatedStories
    } = useStories({
        filters,
    });

    const handleFilter = ({ property, value }) => {
        const isSame = (f) => f.property === property && f.value === value;
        const next = filters.some(isSame)
            ? filters.filter((f) => !isSame(f))
            : [...filters, { property, value }];
        // Use history.push instead to let the Back button undo filter changes
        history.replace({ search: serializeFilters(next) });
    };

    return (
        <ArchivePage>
            <NavBar light />
            <ContentContainer>
                <Grid container spacing={3}>
                    <ArchiveSidebar
                        counts={counts}
                        filters={filters}
                        handleFilter={handleFilter}
                    />
                    <ArchiveBody
                        stories={stories}
                        setActiveStory={setActiveStory}
                        title="Story Archive"
                    />
                </Grid>
            </ContentContainer>
            <Footer />
            <ArchiveModal
                open={!!activeStory.id}
                onClose={() => setActiveStory({})}
                story={activeStory}
            />
        </ArchivePage>
    );
}
