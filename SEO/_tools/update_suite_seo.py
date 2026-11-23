"""Create/refresh SEO master sheets for Restaurant Suite cluster (Nov 2026)."""
from pathlib import Path
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side

OUT = Path(__file__).resolve().parents[1] / "QR_Junction_SEO_Master.xlsx"
TODAY = "2026-11-23"
NAVY = "001B50"
header_font = Font(name="Calibri", bold=True, color="FFFFFF", size=11)
body = Font(name="Calibri", size=10)
thin = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)


def style_header(ws, cols):
    for c in range(1, cols + 1):
        cell = ws.cell(1, c)
        cell.fill = PatternFill("solid", fgColor=NAVY)
        cell.font = header_font
        cell.border = thin
    ws.freeze_panes = "A2"


def write_sheet(wb, name, headers, rows):
    if name in wb.sheetnames:
        del wb[name]
    ws = wb.create_sheet(name)
    for i, h in enumerate(headers, 1):
        ws.cell(1, i, h)
    style_header(ws, len(headers))
    for r_i, row in enumerate(rows, 2):
        for c, v in enumerate(row, 1):
            cell = ws.cell(r_i, c, v)
            cell.font = body
            cell.alignment = Alignment(wrap_text=True, vertical="top")
            cell.border = thin
        ws.row_dimensions[r_i].height = 32
    for i in range(1, len(headers) + 1):
        ws.column_dimensions[chr(64 + i) if i <= 26 else "A"].width = 18
    ws.auto_filter.ref = f"A1:{chr(64 + len(headers))}{1 + len(rows)}"
    return ws


def main():
    if OUT.exists():
        wb = load_workbook(OUT)
        # drop default if regenerating empty
    else:
        wb = Workbook()
        wb.remove(wb.active)

    # Read_Me brief
    if "00_Read_Me" in wb.sheetnames:
        del wb["00_Read_Me"]
    rm = wb.create_sheet("00_Read_Me", 0)
    rm["A1"] = "QR Junction SEO Master — living tracker"
    rm["A1"].font = Font(bold=True, size=14, color=NAVY)
    rm["A2"] = (
        f"Updated {TODAY}. Restaurant Suite cluster (K) filed. "
        "Cluster E how-to/tool owners unchanged. "
        "Research: SEO/research/2026-11-23_restaurant-suite-keywords.md"
    )
    rm.column_dimensions["A"].width = 100

    write_sheet(
        wb,
        "02_Keyword_Map",
        [
            "ID", "Keyword", "Cluster", "Opportunity", "Volume", "Intent",
            "Coverage_Status", "Implementation", "Owner_URL", "Priority",
            "Last_verified", "Notes",
        ],
        [
            ["KW-048", "qr menu vs paper menu", "K — Restaurant Suite", "High", "Niche", "C", "LIVE", "Implemented", "/blog/qr-menu-vs-paper-menu", "P1", TODAY, "Suite Blog 1"],
            ["KW-049", "digital menu vs printed menu", "K — Restaurant Suite", "Medium", "Niche", "C", "LIVE", "Implemented", "/blog/qr-menu-vs-paper-menu", "P1", TODAY, "Supporting Blog 1"],
            ["KW-050", "benefits of QR code menu", "K — Restaurant Suite", "High", "Niche", "I", "LIVE", "Implemented", "/blog/benefits-of-digital-qr-menu-for-restaurants", "P1", TODAY, "Suite Blog 2"],
            ["KW-051", "digital menu for restaurants", "K — Restaurant Suite", "Medium", "Niche", "I", "LIVE", "Implemented", "/blog/benefits-of-digital-qr-menu-for-restaurants", "P1", TODAY, "Supporting"],
            ["KW-052", "QR menu for cafe", "K — Restaurant Suite", "Medium", "Niche", "I", "LIVE", "Implemented", "/blog/why-cafes-choose-digital-qr-menus", "P1", TODAY, "Suite Blog 3"],
            ["KW-053", "premium restaurant digital menu", "K — Restaurant Suite", "Low", "Niche", "C", "LIVE", "Implemented", "/blog/why-cafes-choose-digital-qr-menus", "P1", TODAY, "Supporting"],
            ["KW-054", "restaurant QR ordering", "K — Restaurant Suite", "High", "Niche", "T", "LIVE", "Implemented", "/blog/restaurant-qr-ordering-and-call-waiter", "P1", TODAY, "Suite Blog 4 — not full POS"],
            ["KW-055", "call waiter QR", "K — Restaurant Suite", "Medium", "Niche", "T", "LIVE", "Implemented", "/blog/restaurant-qr-ordering-and-call-waiter", "P1", TODAY, "H2"],
            ["KW-056", "QR code table ordering", "K — Restaurant Suite", "Medium", "Niche", "T", "LIVE", "Implemented", "/blog/restaurant-qr-ordering-and-call-waiter", "P1", TODAY, "Supporting"],
            ["KW-057", "best QR menu software", "K — Restaurant Suite", "High", "Niche", "C", "LIVE", "Implemented", "/blog/best-qr-menu-software-for-restaurants", "P1", TODAY, "Suite Blog 5"],
            ["KW-058", "QR menu software", "K — Restaurant Suite", "Medium", "Niche", "C", "LIVE", "Implemented", "/blog/best-qr-menu-software-for-restaurants", "P1", TODAY, "Supporting"],
            ["KW-059", "QR menu system for restaurants", "K — Restaurant Suite", "Medium", "Niche", "C", "LIVE", "Implemented", "/blog/best-qr-menu-software-for-restaurants", "P1", TODAY, "Supporting"],
            # Cluster E reminders (do not steal)
            ["KW-013", "qr code for food menu", "E — Restaurant menus", "High", "Niche", "T", "LIVE", "Implemented", "/menu-qr-code-generator", "P0", "2026-10-29", "Cluster E — do not reuse as suite title"],
            ["KW-014", "digital menu qr code", "E — Restaurant menus", "Medium", "Niche", "T", "LIVE", "Implemented", "/menu-qr-code-generator", "P0", "2026-10-29", "Cluster E owner"],
            ["KW-015", "restaurant menu qr code", "E — Restaurant menus", "Medium", "Niche", "N", "LIVE", "Implemented", "/menu-qr-code-generator", "P0", "2026-10-29", "Cluster E owner"],
        ],
    )

    write_sheet(
        wb,
        "03_Topic_Clusters",
        ["Cluster", "Theme", "Status", "Primary_owner", "Keywords", "Priority", "Notes"],
        [
            ["E", "QR codes for restaurant menus (tool/how-to)", "DONE 29 Oct 2026", "/menu-qr-code-generator", "food menu; digital menu qr; restaurant menu qr", "P0", "No fourth how-to"],
            ["K", "Restaurant Suite — benefits / ops / software", "LIVE 23 Nov 2026", "/blog/qr-menu-vs-paper-menu", "vs paper; benefits; cafe; ordering; software", "P1", "Five blogs shipped; link to E, do not steal E titles"],
        ],
    )

    write_sheet(
        wb,
        "05_Blog_Inventory",
        ["Slug", "SEO_title", "Primary_keyword", "Implementation", "In_GSC_list", "Notes"],
        [
            ["qr-menu-vs-paper-menu", "QR Menu vs Paper Menu: What Indian Restaurants Should Keep on the Table (2026)", "qr menu vs paper menu", "Implemented", "Yes", "Suite 1"],
            ["benefits-of-digital-qr-menu-for-restaurants", "Benefits of a Digital QR Menu for Restaurants (Live Prices, Themes, Offers)", "benefits of QR code menu", "Implemented", "Yes", "Suite 2"],
            ["why-cafes-choose-digital-qr-menus", "Why Cafes and Premium Restaurants Choose Digital QR Menus", "QR menu for cafe", "Implemented", "Yes", "Suite 3"],
            ["restaurant-qr-ordering-and-call-waiter", "Restaurant QR Ordering and Call Waiter: Table QR Without a Full POS", "restaurant QR ordering", "Implemented", "Yes", "Suite 4"],
            ["best-qr-menu-software-for-restaurants", "Best QR Menu Software for Restaurants (PDF Tools vs Suite vs POS)", "best QR menu software", "Implemented", "Yes", "Suite 5"],
        ],
    )

    write_sheet(
        wb,
        "07_Work_Order",
        ["ID", "Priority", "Task", "Owner_URL", "Status", "Done_date", "Notes"],
        [
            ["W-19", "P1", "Suite Blog 1 vs paper", "/blog/qr-menu-vs-paper-menu", "Implemented", TODAY, ""],
            ["W-20", "P1", "Suite Blog 2 benefits", "/blog/benefits-of-digital-qr-menu-for-restaurants", "Implemented", TODAY, ""],
            ["W-21", "P1", "Suite Blog 3 cafes", "/blog/why-cafes-choose-digital-qr-menus", "Implemented", TODAY, ""],
            ["W-22", "P1", "Suite Blog 4 ordering", "/blog/restaurant-qr-ordering-and-call-waiter", "Implemented", TODAY, ""],
            ["W-23", "P1", "Suite Blog 5 software", "/blog/best-qr-menu-software-for-restaurants", "Implemented", TODAY, ""],
            ["W-24", "P0", "GSC Inspect suite URLs", "09_GSC_Indexing", "Needs indexing", "", "Human click in GSC"],
        ],
    )

    write_sheet(
        wb,
        "08_Content_Gaps",
        ["Gap_ID", "Keyword_or_topic", "Recommended_URL", "Priority", "Status", "Do_not"],
        [
            ["G-09", "Restaurant Suite commercial SERP", "Five suite blogs", "P1", "LIVE", "Do not reuse Cluster E title phrases"],
        ],
    )

    write_sheet(
        wb,
        "09_GSC_Indexing",
        ["Order", "URL", "Why", "Copy_ready", "Inspected_in_GSC", "Indexed", "Notes"],
        [
            [17, "https://www.qrjunction.in/blog/qr-menu-vs-paper-menu", "Suite 1", "Yes", "No", "Unknown", ""],
            [18, "https://www.qrjunction.in/blog/benefits-of-digital-qr-menu-for-restaurants", "Suite 2", "Yes", "No", "Unknown", ""],
            [19, "https://www.qrjunction.in/blog/why-cafes-choose-digital-qr-menus", "Suite 3", "Yes", "No", "Unknown", ""],
            [20, "https://www.qrjunction.in/blog/restaurant-qr-ordering-and-call-waiter", "Suite 4", "Yes", "No", "Unknown", ""],
            [21, "https://www.qrjunction.in/blog/best-qr-menu-software-for-restaurants", "Suite 5", "Yes", "No", "Unknown", ""],
        ],
    )

    write_sheet(
        wb,
        "14_Change_Log",
        ["Date", "Source", "What_changed", "Sheets_updated", "Site_changed", "By"],
        [
            [TODAY, "Restaurant Suite plan",
             "Recreated lean SEO master with Cluster K (suite) keywords KW-048–059, five blogs, GSC 17–21. Research note + FUTURE_ACTIONS Cluster E clarification.",
             "00,02,03,05,07,08,09,14,15", "Yes (5 blogs)", "SEO expert agent"],
        ],
    )

    write_sheet(
        wb,
        "15_Data_Inbox",
        ["Received_date", "Data_type", "Keyword_or_URL", "Filed_into_sheet", "Filed", "Notes", "Raw_file"],
        [
            [TODAY, "keyword", "Restaurant Suite pack (5 blogs)", "02_Keyword_Map", "Yes", "Merged", "2026-11-23_restaurant-suite-keywords.md"],
        ],
    )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
