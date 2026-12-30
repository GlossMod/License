// Render the GMPL documents, notices and local-language indexes from the same grants.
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

var languages = []string{"zh-hans", "en", "ja", "ko", "es", "pt-br", "fr", "de", "ru", "id"}
var rights = []string{"R", "M", "P", "H", "AI", "AN", "C", "F"}

// Each example in the dictionaries has the same prerequisites, in this order.
var scenarios = []string{"", "M", "R", "M R H", "P H", "C", "R H C F", "AI M"}

type description struct{ Summary, Example string }

type edition struct {
	Code   string
	Zh, En description
}

var matrixGranted = map[string]map[string]bool{}

func matrixEditions() []edition {
	seen := map[string]bool{}
	var result []edition
	for mask := 0; mask < 256; mask++ {
		granted := make(map[string]bool)
		for i, key := range rights {
			granted[key] = mask&(1<<i) != 0
		}
		distribution := granted["R"] || granted["P"]
		granted["H"] = granted["H"] && distribution
		granted["F"] = granted["F"] && granted["C"] && distribution
		bits := 0
		for i, key := range rights {
			if granted[key] {
				bits |= 1 << i
			}
		}
		key := fmt.Sprintf("M%03d", bits)
		if seen[key] {
			continue
		}
		seen[key] = true
		matrixGranted[key] = granted
		result = append(result, edition{Code: key,
			Zh: description{Summary: "固定授权组合：仅表中列出的权限获准，署名和其他条件仍适用。", Example: "请按权限表核对具体行为，并随作品附上对应声明和法律文本。"},
			En: description{Summary: "A fixed permission combination. Only the rights shown in the table are granted; attribution and other conditions still apply.", Example: "Check the permission table for each action and ship the matching notice and Legal Code with the Work."},
		})
	}
	return result
}

type terms struct {
	Code, Slug, Name, ID string
	Custom               bool
	Granted              map[string]bool
}

func matrixDisplayName(code string, granted map[string]bool) string {
	parts := []string{}
	all := true
	for _, key := range rights {
		if !granted[key] {
			all = false
			break
		}
	}
	if all {
		parts = append(parts, "Open")
	} else {
		switch {
		case !granted["M"]:
			parts = append(parts, "Original")
		case !granted["R"] && !granted["P"]:
			parts = append(parts, "Personal")
		case granted["R"] && !granted["P"]:
			parts = append(parts, "Standalone")
		case granted["P"] && !granted["R"]:
			parts = append(parts, "Modpack")
		default:
			parts = append(parts, "Share")
		}
		if !granted["C"] {
			parts = append(parts, "NonCommercial")
		} else if !granted["F"] {
			parts = append(parts, "FreeAccess")
		}
		if !granted["H"] && (granted["R"] || granted["P"]) {
			parts = append(parts, "NoRehosting")
		}
		if !granted["AI"] {
			parts = append(parts, "NoAI")
		}
		if !granted["AN"] {
			parts = append(parts, "NoAnthropic")
		}
	}
	return "GMPL-" + strings.Join(parts, "-") + "-" + code
}

// Start with BY and apply each restriction before deriving the dependent rights.
func licenseTerms(code string) (terms, error) {
	t := terms{
		Code: code, Slug: strings.ToLower(code), Custom: code == "CUSTOM",
		Name: "GMPL " + code + " " + version, ID: "GMPL-" + code + "-" + version,
		Granted: make(map[string]bool),
	}
	if t.Custom {
		return t, nil
	}
	if strings.HasPrefix(code, "M") {
		granted, ok := matrixGranted[code]
		if !ok {
			return terms{}, fmt.Errorf("unknown matrix edition %q", code)
		}
		for key, value := range granted {
			t.Granted[key] = value
		}
		t.Name = matrixDisplayName(code, granted) + " " + version
		return t, nil
	}
	parts := strings.Split(code, "-")
	if parts[0] != "BY" {
		return terms{}, fmt.Errorf("missing BY in %q", code)
	}
	p := t.Granted
	for _, key := range rights {
		p[key] = true
	}
	for _, part := range parts[1:] {
		switch part {
		case "NC":
			p["C"] = false
		case "ND":
			p["M"] = false
		case "NR":
			p["R"], p["P"] = false, false
		case "PO":
			p["R"] = false
		case "NP":
			p["P"] = false
		case "NH":
			p["H"] = false
		case "NF":
			p["F"] = false
		case "NAI":
			p["AI"] = false
		case "NAN":
			p["AN"] = false
		default:
			return terms{}, fmt.Errorf("unknown restriction %q in %s", part, code)
		}
	}
	p["H"] = p["H"] && (p["R"] || p["P"])
	p["F"] = p["F"] && p["C"] && (p["R"] || p["P"])
	return t, nil
}

type locale struct {
	Tag string
	T   map[string]any
}

type document struct {
	terms
	locale
	Version           string
	Languages         []locale
	English           map[string]any
	Rights, Scenarios []string
}

type clause struct {
	*document
	Key string
}

func (d *document) Detail(key string) clause {
	return clause{d, key}
}

func (d document) Decision(codes string) any {
	if d.Custom && codes != "" {
		return d.T["check"]
	}
	for _, key := range strings.Fields(codes) {
		if !d.Granted[key] {
			return d.T["deny"]
		}
	}
	return d.T["allow"]
}

// Validate the complete dictionary before writing anything; never silently
// substitute English for a missing paragraph in a translated license.
func validate(path string, value, reference any) error {
	switch ref := reference.(type) {
	case string:
		s, ok := value.(string)
		if !ok || strings.TrimSpace(s) == "" {
			return fmt.Errorf("%s: missing text", path)
		}
	case []any:
		items, ok := value.([]any)
		if !ok || len(items) != len(ref) {
			return fmt.Errorf("%s: expected %d items", path, len(ref))
		}
		for i, item := range items {
			if err := validate(fmt.Sprintf("%s[%d]", path, i), item, ref[i]); err != nil {
				return err
			}
		}
	case map[string]any:
		values, ok := value.(map[string]any)
		if !ok || len(values) != len(ref) {
			return fmt.Errorf("%s: expected %d fields", path, len(ref))
		}
		for key, item := range ref {
			if err := validate(path+"."+key, values[key], item); err != nil {
				return err
			}
		}
	default:
		return fmt.Errorf("%s: invalid dictionary entry", path)
	}
	return nil
}

func loadLocales(dir string, catalog []edition) ([]locale, error) {
	var locales []locale
	for _, tag := range languages {
		data, err := os.ReadFile(filepath.Join(dir, "i18n", tag+".json"))
		if err != nil {
			return nil, err
		}
		l := locale{Tag: tag}
		if err := json.Unmarshal(data, &l.T); err != nil {
			return nil, fmt.Errorf("%s: %w", tag, err)
		}
		// The original bilingual catalog remains the source of these summaries.
		if tag == "en" || tag == "zh-hans" {
			summaries := make(map[string]any)
			for _, e := range catalog {
				desc := e.En
				if tag == "zh-hans" {
					desc = e.Zh
				}
				summaries[e.Code] = []any{desc.Summary, desc.Example}
			}
			l.T["editions"] = summaries
		} else if editions, ok := l.T["editions"].(map[string]any); ok {
			for _, e := range catalog {
				if _, exists := editions[e.Code]; !exists {
					editions[e.Code] = []any{"Fixed permission combination.", "Check the permission table."}
				}
			}
		}
		locales = append(locales, l)
		if err := validate(tag, l.T, locales[0].T); err != nil {
			return nil, err
		}
	}
	return locales, nil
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
	matrix := matrixEditions()
	fullCatalog := append(catalog, matrix...)
	locales, err := loadLocales(dir, fullCatalog)
	if err != nil {
		return err
	}
	funcs := template.FuncMap{"inc": func(n int) int { return n + 1 }, "fields": strings.Fields}
	templates, err := template.New("gmpl").Funcs(funcs).Option("missingkey=error").ParseGlob(filepath.Join(dir, "*.tmpl"))
	if err != nil {
		return err
	}
	var editions []terms
	seen := make(map[string]bool)
	for _, entry := range append(fullCatalog, edition{Code: "CUSTOM"}) {
		t, err := licenseTerms(entry.Code)
		if err != nil {
			return err
		}
		if seen[t.ID] {
			return fmt.Errorf("duplicate catalog entry: %s", t.ID)
		}
		seen[t.ID] = true
		editions = append(editions, t)
	}
	count := 0
	emit := func(path, name string, data any) error {
		var content bytes.Buffer
		if err := templates.ExecuteTemplate(&content, name+".tmpl", data); err != nil {
			return fmt.Errorf("%s: %w", path, err)
		}
		count++
		if check {
			existing, err := os.ReadFile(path)
			if err != nil {
				return err
			}
			if !bytes.Equal(existing, content.Bytes()) {
				return fmt.Errorf("%s does not match its template", path)
			}
			return nil
		}
		if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
			return err
		}
		return os.WriteFile(path, content.Bytes(), 0644)
	}
	d := document{Version: version, Languages: locales, Rights: rights, Scenarios: scenarios}
	for _, l := range locales {
		if l.Tag == "en" {
			d.English = l.T
		}
	}
	for _, l := range locales {
		d.locale = l
		index := struct {
			document
			Editions []terms
		}{d, editions}
		if err := emit(filepath.Join("docs", version, "index."+l.Tag+".md"), "index.md", index); err != nil {
			return err
		}
		for _, t := range editions {
			d.terms = t
			out := filepath.Join("licenses", t.Slug, version)
			for _, kind := range []string{"deed", "legalcode"} {
				if err := emit(filepath.Join(out, kind+"."+l.Tag+".md"), kind+".md", &d); err != nil {
					return err
				}
			}
			if err := emit(filepath.Join(out, "GMPL-NOTICE."+l.Tag+".txt"), "notice.txt", d); err != nil {
				return err
			}
			if l.Tag == "zh-hans" {
				if err := emit(filepath.Join(out, "GMPL-NOTICE.txt"), "GMPL-NOTICE.txt", d); err != nil {
					return err
				}
			}
		}
	}
	fmt.Printf("GMPL %s: %d editions, %d languages, %d files\n", version, len(editions), len(locales), count)
	return nil
}

func main() {
	check := flag.Bool("check", false, "check committed files without modifying them")
	flag.Parse()
	if err := render(*check); err != nil {
		log.Fatal(err)
	}
}
