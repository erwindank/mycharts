from flask import Blueprint, jsonify, request, Response
import io
import csv
import re
import urllib.parse
import requests as req_lib

bp = Blueprint('sync', __name__, url_prefix='/api/sync')


def api_error(message, status=400):
    return jsonify({'error': message}), status


# ── GOOGLE SHEETS ─────────────────────────────────────────────────

@bp.route('/sheets-proxy', methods=['GET'])
def sheets_proxy():
    """Proxy-fetch a public Google Sheet CSV using paginated gviz/tq calls.

    Google's export?format=csv silently truncates large public sheets at ~100-150k rows
    regardless of whether the request is from a browser or a server. The gviz/tq endpoint
    supports SQL-style LIMIT/OFFSET so we can page through the entire sheet in chunks.
    """
    sheet_id = request.args.get('sheetId', '').strip()
    gid = request.args.get('gid', '').strip()

    if not sheet_id or not re.match(r'^[a-zA-Z0-9_-]+$', sheet_id):
        return api_error('Invalid sheet ID')
    if gid and not gid.isdigit():
        return api_error('Invalid gid')

    req_headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    }

    PAGE_SIZE = 50000
    # Memory fix 2026-12-01 (Render restarted the server for going over its
    # memory limit): this used to turn every cell of the whole sheet into a
    # Python list of strings, then write it all out again — roughly 10x the
    # sheet's size in RAM, enough to blow the 512 MB instance on a big
    # library. Now each page is kept as the raw CSV bytes Google sent, and
    # only one page at a time is parsed (just to count its rows).
    parts = []   # raw CSV bytes, header once, then each page's data lines
    offset = 0
    first_page = True

    try:
        while True:
            tq = urllib.parse.quote(f"select * limit {PAGE_SIZE} offset {offset}")
            page_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}/gviz/tq?tqx=out:csv&tq={tq}"
            if gid and gid != '0':
                page_url += f"&gid={gid}"

            r = req_lib.get(page_url, headers=req_headers, timeout=120)
            r.raise_for_status()

            ct = r.headers.get('content-type', '')
            if 'text/html' in ct:
                return api_error('Sheet is not public — set sharing to "Anyone with the link can view"', 403)

            body = r.content
            del r
            if body.startswith(b'\xef\xbb\xbf'):   # drop the UTF-8 BOM
                body = body[3:]
            if not body.strip():
                break

            # gviz/tq puts the header row on every page. Header cells are
            # plain column names (no line breaks inside), so the first line
            # break ends it.
            nl = body.find(b'\n')
            header = body if nl < 0 else body[:nl + 1]
            data = b'' if nl < 0 else body[nl + 1:]
            del body

            if first_page:
                parts.append(header if header.endswith(b'\n') else header + b'\n')
                first_page = False

            # Count this page's rows with the csv reader (a cell can hold a
            # line break, so counting lines would be wrong). Nothing is kept.
            row_count = sum(1 for _ in csv.reader(io.StringIO(data.decode('utf-8'))))

            if data:
                parts.append(data if data.endswith(b'\n') else data + b'\n')
            del data

            if row_count < PAGE_SIZE:
                break

            offset += PAGE_SIZE

        return Response(
            b''.join(parts),
            content_type='text/csv; charset=utf-8',
        )
    except req_lib.exceptions.Timeout:
        return api_error('Sheet fetch timed out — try again', 504)
    except req_lib.exceptions.HTTPError as e:
        return api_error(f'Could not fetch sheet ({e.response.status_code})', 502)
    except Exception as e:
        return api_error(f'Could not fetch sheet: {str(e)}', 502)
