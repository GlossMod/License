// Render the fixed GMPL 1.0 editions. CUSTOM has its own author-selected terms.
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"strings"
	"text/template"
)

const version = "1.0"

type description struct{ Summary, Example string }

type edition struct {
	Code   string
	Zh, En description
}

type terms struct {
	Name, ID                 string
	R, M, P, H, AI, AN, C, F bool
	description
}

// Start with BY and apply each restriction before deriving the dependent rights.
func fixedTerms(code string) (terms, error) {
	parts := strings.Split(code, "-")
	if parts[0] != "BY" {
		return terms{}, fmt.Errorf("missing BY in %q", code)
	}
	t := terms{
		Name: "GMPL " + code + " " + version, ID: "GMPL-" + code + "-" + version,
		R: true, M: true, P: true, H: true, AI: true, AN: true, C: true, F: true,
	}
	for _, part := range parts[1:] {
		switch part {
		case "NC":
			t.C = false
		case "ND":
			t.M = false
		case "NR":
			t.R, t.P = false, false
		case "PO":
			t.R = false
		case "NP":
			t.P = false
		case "NH":
			t.H = false
		case "NF":
			t.F = false
		case "NAI":
			t.AI = false
		case "NAN":
			t.AN = false
		default:
			return terms{}, fmt.Errorf("unknown restriction %q in %s", part, code)
		}
	}
	t.H = t.H && (t.R || t.P)
	t.F = t.F && t.C && (t.R || t.P)
	return t, nil
}

func render(check bool) error {
	dir := filepath.Join("templates", version)
	data, err := os.ReadFile(filepath.Join(dir, "catalog.json"))
	if err != nil {
		return err
	}
	var catalog []edition
	if err := json.Unmarshal(data, &catalog); err != nil {
		return err
	}
	templates, err := template.ParseGlob(filepath.Join(dir, "*.tmpl"))
	if err != nil {
		return err
	}
	seen := make(map[string]bool)
	for _, entry := range catalog {
		t, err := fixedTerms(entry.Code)
		if err != nil {
			return err
		}
		if seen[t.ID] || entry.Zh.Summary == "" || entry.En.Summary == "" || entry.Zh.Example == "" || entry.En.Example == "" {
			return fmt.Errorf("duplicate or incomplete catalog entry: %s", t.ID)
		}
		seen[t.ID] = true
		out := filepath.Join("licenses", strings.ToLower(entry.Code), version)
		if !check {
			if err := os.MkdirAll(out, 0755); err != nil {
				return err
			}
		}
		for _, file := range []string{"deed.zh-hans.md", "deed.en.md", "legalcode.zh-hans.md", "legalcode.en.md", "GMPL-NOTICE.txt"} {
			t.description = entry.Zh
			if strings.HasSuffix(file, ".en.md") {
				t.description = entry.En
			}
			var content bytes.Buffer
			if err := templates.ExecuteTemplate(&content, file+".tmpl", t); err != nil {
				return err
			}
			path := filepath.Join(out, file)
			if check {
				existing, err := os.ReadFile(path)
				if err != nil {
					return err
				}
				if !bytes.Equal(existing, content.Bytes()) {
					return fmt.Errorf("%s does not match its template", path)
				}
			} else if err := os.WriteFile(path, content.Bytes(), 0644); err != nil {
				return err
			}
		}
	}
	fmt.Printf("GMPL %s: %d fixed editions\n", version, len(catalog))
	return nil
}

func main() {
	check := flag.Bool("check", false, "check committed files without modifying them")
	flag.Parse()
	if err := render(*check); err != nil {
		log.Fatal(err)
	}
}
