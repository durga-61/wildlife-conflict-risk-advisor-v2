"""
Structured Human-Wildlife Conflict knowledge base.

This mirrors the content of Wildlife_Conflict_Knowledge_Base.pdf (the same
document used as the knowledge source for the IBM watsonx Orchestrate agent),
encoded as structured data so the FastAPI backend can run a transparent,
explainable risk assessment without requiring a live LLM call.

Seasons use generic labels (harvest / dry / monsoon / sowing / post_monsoon /
fruit_ripening / year_round) so the model isn't tied to one specific calendar.
"""

SPECIES = {
    "elephant": {
        "display_name": "Asian Elephant",
        "scientific_name": "Elephas maximus",
        "icon": "elephant",
        "triggers": [
            "Crop raiding of paddy, sugarcane, banana, and jackfruit",
            "Movement along fragmented migratory corridors",
            "Search for water during dry periods",
            "Lone bull movement during musth (heightened aggression risk)",
        ],
        "high_risk_seasons": ["harvest", "dry"],
        "medium_risk_seasons": ["monsoon"],
        "low_risk_seasons": ["post_monsoon"],
        "warning_signs": [
            "Fresh dung, footprints, or broken vegetation near field boundaries",
            "Herd sightings within 2-3 km in the last 72 hours",
            "Damaged fencing or water-tank access points",
        ],
        "mitigation": [
            "Activate community WhatsApp/SMS early-warning network on confirmed herd movement",
            "Maintain solar-powered electric fencing along known corridor edges",
            "Use trench barriers or beehive fencing (elephants avoid bee activity)",
            "Maintain a minimum 50m distance; never approach or chase",
            "Coordinate with the Forest Department Rapid Response Team for confirmed near-habitation presence",
        ],
    },
    "leopard": {
        "display_name": "Leopard",
        "scientific_name": "Panthera pardus",
        "icon": "leopard",
        "triggers": [
            "Predation on unsecured livestock (goats, dogs, calves)",
            "Dense scrub or sugarcane fields adjacent to habitation used as daytime cover",
            "High stray-dog population attracting leopards as prey source",
        ],
        "high_risk_seasons": ["dry"],
        "medium_risk_seasons": ["harvest"],
        "low_risk_seasons": ["monsoon", "post_monsoon"],
        "warning_signs": [
            "Pugmarks near livestock enclosures or water points",
            "Repeated livestock kills in a small radius over consecutive nights",
            "Alarm calls from dogs, langurs, or peafowl at dusk near forest-adjacent hamlets",
        ],
        "mitigation": [
            "House livestock in fully enclosed, roofed pens at night",
            "Install motion-sensor lighting around homesteads bordering scrub/forest",
            "Avoid walking alone at dusk/dawn near dense cover",
            "Report confirmed sightings to the Forest Department; never attempt to trap or confront",
        ],
    },
    "bear": {
        "display_name": "Sloth Bear",
        "scientific_name": "Melursus ursinus",
        "icon": "bear",
        "triggers": [
            "Foraging for termites, fruiting trees (mahua, jackfruit), and beehives near village fringes",
            "Sudden encounters on forest paths with poor visibility",
            "Attraction to unsecured garbage and food waste",
        ],
        "high_risk_seasons": ["fruit_ripening"],
        "medium_risk_seasons": ["post_monsoon"],
        "low_risk_seasons": ["dry", "harvest"],
        "warning_signs": [
            "Claw marks on trees, dug-up termite mounds, or torn beehives near paths",
            "Recent bear sightings reported within the same forest range",
        ],
        "mitigation": [
            "Avoid single-person travel through dense forest paths at dawn/dusk in high-activity seasons",
            "Make noise while walking in known bear habitat",
            "Secure garbage and food waste in closed bins away from home perimeters",
            "Back away slowly if encountered; do not run",
        ],
    },
    "wild_boar": {
        "display_name": "Wild Boar",
        "scientific_name": "Sus scrofa",
        "icon": "boar",
        "triggers": [
            "Crop raiding of root vegetables, groundnut, and grain in sounder (group) numbers",
            "Rapid local population growth expanding raid range",
            "Attraction to irrigated fields during dry periods",
        ],
        "high_risk_seasons": ["sowing"],
        "medium_risk_seasons": ["monsoon"],
        "low_risk_seasons": ["harvest", "dry"],
        "warning_signs": [
            "Rooting damage (overturned soil) along field boundaries",
            "Repeated night-time crop losses reported by multiple adjoining farms",
        ],
        "mitigation": [
            "Install solar fencing or trench barriers around vulnerable field clusters",
            "Organize community night-watch rotation during high-risk sowing weeks",
            "Coordinate with forest/agriculture department on approved deterrents; avoid unauthorized culling",
        ],
    },
    "monkey": {
        "display_name": "Monkey / Primate",
        "scientific_name": "Macaca mulatta / Macaca radiata",
        "icon": "monkey",
        "triggers": [
            "Habituation to human food near temples, markets, and residential waste",
            "Crop raiding of fruit, vegetables, and grain near forest-adjacent farmland",
            "Habitat loss pushing troops into settlements",
        ],
        "high_risk_seasons": ["dry", "fruit_ripening"],
        "medium_risk_seasons": ["harvest"],
        "low_risk_seasons": ["monsoon"],
        "warning_signs": [
            "Repeated troop sightings within residential or agricultural zones over consecutive days",
            "Increased aggression or food-snatching incidents near markets/temples",
        ],
        "mitigation": [
            "Never feed monkeys directly — this drives habituation and aggression",
            "Secure food waste and kitchen windows/doors in high-troop-density areas",
            "Use monkey-proof storage for grain and produce",
            "Report persistent troop conflict to municipal/forest authorities",
        ],
    },
}

SEASON_LABELS = {
    "harvest": "Harvest season",
    "dry": "Dry / summer season",
    "monsoon": "Monsoon season",
    "sowing": "Sowing season",
    "post_monsoon": "Post-monsoon season",
    "fruit_ripening": "Fruit-ripening season",
}

RISK_FRAMEWORK = {
    "High": (
        "Species is in its known high-activity season for this behavior pattern, AND recent "
        "sightings/incidents were reported nearby, AND/OR the area has weak preventive measures in place."
    ),
    "Medium": (
        "Species is in a moderate-activity season, or an isolated recent sighting was reported "
        "without repeated incidents; some preventive measures are already in place."
    ),
    "Low": (
        "Species is in a low-activity season for this region, no recent sightings/incidents were "
        "reported, and standard preventive measures are already in place."
    ),
}

GENERAL_RESPONSE_STEPS = [
    "Confirm the report (location, species, time) before broadcasting an alert",
    "Notify residents/farmers within the estimated affected radius via the fastest available channel",
    "Advise avoidance of the affected area rather than confrontation or pursuit",
    "Escalate to the Forest Department Rapid Response Team for High risk classifications",
    "Log the incident for seasonal/regional pattern tracking",
]
