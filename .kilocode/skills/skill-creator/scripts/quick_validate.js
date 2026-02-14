#!/usr/bin/env node
/*
Quick validation script for skills - minimal version
*/

const fs = require("fs");
const path = require("path");
const yaml = require("yaml");

const validateSkill = (skillPath) => {
    // Basic validation of a skill
    const skillDir = path.resolve(skillPath);

    // Check SKILL.md exists
    const skillMd = path.join(skillDir, "SKILL.md");
    if (!fs.existsSync(skillMd)) {
        return [false, "SKILL.md not found"];
    }

    // Read and validate frontmatter
    const content = fs.readFileSync(skillMd, "utf8");
    if (!content.startsWith("---")) {
        return [false, "No YAML frontmatter found"];
    }

    // Extract frontmatter
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) {
        return [false, "Invalid frontmatter format"];
    }

    const frontmatterText = match[1];

    // Parse YAML frontmatter
    let frontmatter;
    try {
        frontmatter = yaml.parse(frontmatterText);
        if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
            return [false, "Frontmatter must be a YAML dictionary"];
        }
    } catch (error) {
        return [false, `Invalid YAML in frontmatter: ${error}`];
    }

    // Define allowed properties
    const ALLOWED_PROPERTIES = new Set([
        "name",
        "description",
        "license",
        "allowed-tools",
        "metadata",
        "compatibility",
    ]);

    // Check for unexpected properties(excluding nested keys under metadata)
    const unexpectedKeys = Object.keys(frontmatter).filter(
        (key) => !ALLOWED_PROPERTIES.has(key)
    );
    if (unexpectedKeys.length > 0) {
        return [
            false,
            `Unexpected key(s) in SKILL.md frontmatter: ${unexpectedKeys.sort().join(", ")}. ` +
            `Allowed properties are: ${Array.from(ALLOWED_PROPERTIES).sort().join(", ")}`,
        ];
    }

    // Check required fields
    if (!Object.prototype.hasOwnProperty.call(frontmatter, "name")) {
        return [false, "Missing 'name' in frontmatter"];
    }
    if (!Object.prototype.hasOwnProperty.call(frontmatter, "description")) {
        return [false, "Missing 'description' in frontmatter"];
    }

    // Extract name for validation
    let name = frontmatter.name ?? "";
    if (typeof name !== "string") {
        return [false, `Name must be a string, got ${typeof name}`];
    }
    name = name.trim();
    if (name) {
        // Check naming convention(kebab -case: lowercase with hyphens)
        if (!/^[a-z0-9-]+$/.test(name)) {
            return [
                false,
                `Name '${name}' should be kebab-case (lowercase letters, digits, and hyphens only)`,
            ];
        }
        if (name.startsWith("-") || name.endsWith("-") || name.includes("--")) {
            return [
                false,
                `Name '${name}' cannot start/end with hyphen or contain consecutive hyphens`,
            ];
        }
        // Check name length(max 64 characters per spec)
        if (name.length > 64) {
            return [
                false,
                `Name is too long (${name.length} characters). Maximum is 64 characters.`,
            ];
        }
    }

    // Extract and validate description
    let description = frontmatter.description ?? "";
    if (typeof description !== "string") {
        return [false, `Description must be a string, got ${typeof description}`];
    }
    description = description.trim();
    if (description) {
        // Check for angle brackets
        if (description.includes("<") || description.includes(">")) {
            return [false, "Description cannot contain angle brackets (< or >)"];
        }
        // Check description length(max 1024 characters per spec)
        if (description.length > 1024) {
            return [
                false,
                `Description is too long (${description.length} characters). Maximum is 1024 characters.`,
            ];
        }
    }

    // Validate compatibility field if present(optional)
    const compatibility = frontmatter.compatibility ?? "";
    if (compatibility) {
        if (typeof compatibility !== "string") {
            return [false, `Compatibility must be a string, got ${typeof compatibility}`];
        }
        if (compatibility.length > 500) {
            return [
                false,
                `Compatibility is too long (${compatibility.length} characters). Maximum is 500 characters.`,
            ];
        }
    }

    return [true, "Skill is valid!"];
};

if (require.main === module) {
    if (process.argv.length !== 3) {
        console.log("Usage: node quick_validate.js <skill_directory>");
        process.exit(1);
    }

    const [valid, message] = validateSkill(process.argv[2]);
    console.log(message);
    process.exit(valid ? 0 : 1);
}

module.exports = {
    validateSkill,
};
