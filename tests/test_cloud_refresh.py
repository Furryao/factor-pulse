import copy
import json
import sys
import unittest
from pathlib import Path
import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from refresh_investor import DataError, check, clocks, features, panel, IDS, replay_targets, prefix_hash
from factor_metrics import validate_and_prepare


class CloudIntegrity(unittest.TestCase):
    def market(self):
        days = pd.bdate_range('2026-01-01', periods=50).strftime('%Y%m%d')
        return pd.DataFrame([{'ts_code': code, 'trade_date': day, 'open': 10+i*.1,
            'close': 10+i*.1+(j % 3)*.01, 'adj_factor': 1., 'vol': 100+i*j}
            for j, code in enumerate(('600000.SH', '000001.SZ', '300001.SZ'))
            for i, day in enumerate(days)])

    def test_future_perturbation(self):
        raw = self.market()
        cutoff = sorted(raw.trade_date.unique())[30]
        before = features(raw).loc[lambda x: x.trade_date <= cutoff].reset_index(drop=True)
        changed = raw.copy()
        changed.loc[changed.trade_date > cutoff, ['open', 'close', 'vol', 'adj_factor']] *= 7
        after = features(changed).loc[lambda x: x.trade_date <= cutoff].reset_index(drop=True)
        pd.testing.assert_frame_equal(before, after)

    def test_holiday_and_next_session_clock(self):
        sessions = ['20260924','20260928','20260929','20260930','20261008','20261009','20261012','20261016','20261019','20261023','20261026']
        weekly = clocks(sessions, 'weekly')
        row = next(c for c in weekly if c['signal'] == '2026-09-30')
        self.assertEqual(row, {'signal':'2026-09-30','start':'2026-10-08','end':'2026-10-12'})
        self.assertNotIn('2026-10-16', [c['signal'] for c in weekly if c['end'] <= '2026-10-23'])

    def test_gate_rejects_future_feature_and_same_day_label(self):
        f = features(self.market())
        days = sorted(f.trade_date.unique())
        clock = dict(zip(('signal','start','end'), [str(pd.Timestamp(days[i]).date()) for i in (30,31,36)]))
        basic = pd.DataFrame({'ts_code':['600000.SH','000001.SZ','300001.SZ'],'total_mv':[10.,20.,30.],'pe_ttm':[10.,20.,30.]})
        p = panel(f, clock, basic, pd.DataFrame({'ts_code':[]}))
        self.assertEqual(set(p.factor_id), set(IDS))
        self.assertFalse(p.symbol.str.startswith('300').any())
        validate_and_prepare(p)
        p.loc[0,'score_available_at'] = clock['end']+'T18:00:00+08:00'
        with self.assertRaisesRegex(ValueError, 'future_feature'):
            validate_and_prepare(p)
        p.loc[0,'score_available_at'] = p.loc[0,'data_cutoff_ts']
        p.loc[0,'return_start_session'] = clock['signal']
        with self.assertRaisesRegex(ValueError, 'label_starts'):
            validate_and_prepare(p)

    def test_missing_and_truncated_responses_fail(self):
        with self.assertRaises(DataError):
            check(pd.DataFrame(), 'daily_basic', '20261023')
        with self.assertRaises(DataError):
            check(pd.DataFrame(index=range(6000)), 'daily', '20261023')

    def test_reviewed_adjustments_are_scoped_and_leave_published_history_unchanged(self):
        path = Path(__file__).resolve().parents[1] / 'scripts' / 'review_20261217.json'
        review = json.loads(path.read_text())
        for mode in ('weekly', 'monthly'):
            record = review[mode]
            self.assertEqual(set(record['pairs']), set(IDS))
            clocks = [{'signal': record[k]} for k in ('previous', 'signal')]
            pub = {'end': record['signal'], 'factors': {
                fid: {'periods': [{'date': record['signal'], 'spread': pair[0]}]}
                for fid, pair in record['pairs'].items()}}
            fixture = copy.deepcopy(review)
            fixture[mode]['prefix_sha256'] = prefix_hash(pub)
            original = copy.deepcopy(pub)
            targets = replay_targets(mode, pub, clocks, record['cohorts'], fixture)
            self.assertEqual(pub, original)
            self.assertEqual(targets, {fid: v[1] for fid, v in record['pairs'].items()})
            with self.assertRaisesRegex(DataError, 'cohorts'):
                replay_targets(mode, pub, clocks, 'different', fixture)
            pub['factors'][IDS[0]]['periods'][0]['spread'] += 0.00001
            with self.assertRaisesRegex(DataError, 'history'):
                replay_targets(mode, pub, clocks, record['cohorts'], fixture)
            pub['end'] = '2027-01-29'
            for f in pub['factors'].values():
                f['periods'].append({'date': pub['end'], 'spread': 0.123})
            self.assertEqual(replay_targets(mode, pub, clocks, 'new groups', review),
                             dict.fromkeys(IDS, 0.123))

if __name__ == '__main__':
    unittest.main()
