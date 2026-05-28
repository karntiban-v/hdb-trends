import requests, psycopg2, os
from dotenv import load_dotenv

load_dotenv()
conn = psycopg2.connect(
    host=os.getenv('DB_HOST'), port=os.getenv('DB_PORT'),
    dbname=os.getenv('DB_NAME'), user=os.getenv('DB_USER'),
    password=os.getenv('DB_PASSWORD')
)
cur = conn.cursor()

url = 'https://data.gov.sg/api/action/datastore_search'
resource_id = 'd_8b84c4ee58e3cfc0ece0d773c8ca6abc'
offset, limit = 0, 10000

while True:
    r = requests.get(url, params={'resource_id': resource_id,
                                  'limit': limit, 'offset': offset})
    records = r.json()['result']['records']
    if not records: break
    for rec in records:
        cur.execute('''
            INSERT INTO transactions
            (month, town, flat_type, block, street_name,
             storey_range, floor_area_sqm, flat_model,
             lease_commence, remaining_lease, resale_price)
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        ''', (
            rec['month'] + '-01', rec['town'], rec['flat_type'],
            rec.get('block'), rec.get('street_name'),
            rec.get('storey_range'), rec.get('floor_area_sqm'),
            rec.get('flat_model'), rec.get('lease_commence_date'),
            rec.get('remaining_lease'), rec['resale_price']
        ))
    conn.commit()
    offset += limit
    print(f'Loaded {offset} records...')

cur.close()
conn.close()
print('Data load complete.')
