package main

import (
	"strings"
	"testing"
)

func TestEditionGrants(t *testing.T) {
	expected := map[string]string{
		"BY":                  "R M P H AI AN C F",
		"BY-NC":               "R M P H AI AN",
		"BY-ND":               "R P H AI AN C F",
		"BY-NC-ND":            "R P H AI AN",
		"BY-NR":               "M AI AN C",
		"BY-NC-NP":            "R M H AI AN",
		"BY-NC-NH":            "R M P AI AN",
		"BY-NF":               "R M P H AI AN C",
		"BY-NAI":              "R M P H AN C F",
		"BY-NAN":              "R M P H AI C F",
		"BY-NC-NAI-NAN":       "R M P H",
		"BY-NC-PO-NAI-NAN":    "M P H",
		"BY-NC-NR-NAI-NAN":    "M",
		"BY-NC-ND-NR-NAI-NAN": "",
		"CUSTOM":              "",
	}
	for code, want := range expected {
		p, err := licenseTerms(code)
		if err != nil {
			t.Fatal(err)
		}
		var got []string
		for _, key := range rights {
			if p.Granted[key] {
				got = append(got, key)
			}
		}
		if strings.Join(got, " ") != want {
			t.Errorf("%s: grants %v, want %s", code, got, want)
		}
	}
}

func TestScenarioDecisions(t *testing.T) {
	for _, tc := range []struct{ code, required, want string }{
		{"BY-NC-PO-NAI-NAN", "P H", "yes"},
		{"BY-NC-PO-NAI-NAN", "M R H", "no"},
		{"BY-NC-NH", "P H", "no"},
		{"BY-NF", "C", "yes"},
		{"BY-NF", "R H C F", "no"},
		{"BY-ND", "AI M", "no"},
		{"BY-NAN", "AI M", "yes"},
		{"CUSTOM", "R", "check"},
		{"CUSTOM", "", "yes"},
	} {
		p, err := licenseTerms(tc.code)
		if err != nil {
			t.Fatal(err)
		}
		d := document{terms: p, locale: locale{T: map[string]any{"allow": "yes", "deny": "no", "check": "check"}}}
		if got := d.Decision(tc.required); got != tc.want {
			t.Errorf("%s / %s: got %v, want %s", tc.code, tc.required, got, tc.want)
		}
	}
}

func TestRejectIncompleteTranslations(t *testing.T) {
	ref := map[string]any{"M": []any{"allowed", "denied"}}
	for _, bad := range []map[string]any{
		{"P": []any{"allowed", "denied"}},
		{"M": []any{"allowed"}},
		{"M": []any{"allowed", " "}},
		{"M": []any{"allowed", nil}},
	} {
		if err := validate("details", bad, ref); err == nil {
			t.Errorf("accepted incomplete translation: %v", bad)
		}
	}
}
