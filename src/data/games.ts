import { Game, Winner } from '../types';

export const PROMOTIONAL_SLIDES = [
  {
    id: 'slide_aviator',
    title: 'TAKE FLIGHT WITH AVIATOR',
    subtitle: 'CASH OUT BEFORE THE CRASH',
    tag: 'Zoro00 Premium',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4QCI2uymogcf_gBAg_MbrMZW_3qBMcv7BWgVBRk_R1ctUE6EvrXRJKM887h-WJykFdKCQsmRUq7mF7rlaKqB5T-XGATYuZ-Rp1ZIpB34bRQrBRjEH5_qgnTqTrG0NH5mfXUp8PfWURjaymQJptECs--1vJVQloXA_GavvtlFvV6ibLKNFGTnLCs6Ft9C2iol-6SwyKxH-PH6wOlRdsx1D8DaT8BWnjsF9Ou28pAt0ZiYwwDP-j69mIe854FokM3pn9W4PKWFXxkQ',
    actionText: 'PLAY NOW',
    linkGameId: 'aviator'
  },
  {
    id: 'slide_cricket',
    title: 'LIVE CRICKET BETTING',
    subtitle: 'HIGHEST ODDS & GLOBAL MARKETS',
    tag: 'Zoro00 Sports',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLuVIDiZTq0ZYiZ-h5vZeNa5fWyyT9db-0aBjV3zfr3akLRoT6Vrl0Srtz2_vvnYTUemJ5xBWdXgqG8Gm9cokz_7OygRVx60h97rh2IMjBGwOdtjzHfLRFRijPSSf0Uvcv9994aFE4fGegtPplBEQvol7HNQwQLMlFvthmqg7kruYW68fRBzPknhzb2pfQ12UFDB-uEwo-XMwEdqUPoIaxSBRdCgZ5BLyzMnH-VmpSAHrtor1z-AENxBvQ',
    actionText: 'BET NOW',
    linkGameId: '9wickets_sports'
  },
  {
    id: 'slide_bonus',
    title: 'Thursday Membership Bonus',
    subtitle: 'CLAIM YOUR WEEKLY BONUSES',
    tag: 'LIMITED TIME',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLvU3jLMaJLJTiZ6_Ig9f-Kdx9Hs9HYdnc1EM2G__FTI6F0De31mzfZnf2X7ebkIqGvrepCy8vhg2IXRnyrQJzRMTXpik4eKv6lxsbRdIOXV_AjVHrydGq8RZApp3CtPX6ubu9Vfv14JtGOy1wkMzOFd96eE-YKjhuhNekAEppX5ltkiWWLRx2z-nsI9qTxFGtULo6fM_XzdP9GkiiAJiXj78U9Vc1pPLbbMenjsv3IB_geGWfoFkrAzrg',
    actionText: 'CLAIM NOW',
    linkGameId: 'bonus_info'
  },
  {
    id: 'slide_slots',
    title: 'Mega Jackpot Slots',
    subtitle: 'SPIN AND WIN MULTIPLIERS',
    tag: 'JACKPOT ALIGN',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLsha7u1tkw0pqE-tQekbSdixwyk88MqqNm-IbSQJzPTlBSXHvYQh13fIP5xAnJvpRAUCI9-qg0Q4IQYWKLQ1yP_EHAMfSCjdd78wYeR4I_sepp5V2XpOXFU4Z4zoI5GhxYW-Umo0JaSBe0mynRpf5QyhJFDw-VvAbPV8-ed-4jPbm62KgTr0daWPrVwMkVtIJiimAGAa5lD4JCJQf3uoaAMQvpTfWyG240yRXsJQi3wnscZGnOAG-xJTYg',
    actionText: 'SPIN NOW',
    linkGameId: 'slots'
  }
];

export const HOT_GAMES: Game[] = [
  {
    id: 'aviator',
    title: 'Aviator',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnYLPIFWSd4AgntdN8YcSDUXmi9YNyjCV8JjW5THhyOys8PMesSQFVgCOwz0g-AMPZ-a36TLSUMIvFOadEXqNXOfgMZaXktmrzDxtIEfCvWk3pnhyisXJWQNOHdJN2dlsEeMrgUEue21lNpRZifdPkHqPCMP0dNAKZfy9Tg2vD407hhedC8dasrFVc3R2gKdBbbgq2oQTC1722m0aWReahDfjDvTTJDy0Naykk06t_1k1g_O_H-_iY2f7R16PFI8dG8LEIxF5PCC8',
    featured: true,
    tag: 'HOT FEATURED'
  },
  {
    id: 'flyx',
    title: 'FlyX',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAiVIAlxgSiwZkrD5W0hjL-iNEGd6KefjSj0JXWxYQXpY8yAP1twoM0GLue2HcN4NPG7csQ1FFzjxq_R8vjCE2wWYFWK6xNrQYwoisCDjcGouwqPfdNAT_vpeeY7l6HCQYsbhACunRXRmRuuwdo9tXzqNyaO8_XLS4DEeGue4bOlkp6Xmbn5pX3ZZW-SJ645jJXdnj_ENg63J9xMEJpTcZqxFn_YJgGBl2tz-7YV91s0hSnVx7_yZCMxxj2sbZu2XRbxZ1rMFlUZrQ'
  },
  {
    id: 'super_ace',
    title: 'Super Ace',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAsiKMK4QpUNXs03zUtLHNSoIDJa8YfyEg4-JMSNhqbsQKu6iYu8IQQGzQU5FSrXD5aziQQ0Og-u7nganIdiCrkod6ROPkgNc3ddOG2sdPfe_i3ErdSKy5Qwawowa3wEaYh7mfhM3YjshRcfYEBm2qH39zpDu9uVBqpg0p250T9D-ENStLexw4vmdDbjG4FIQ463S0DzLVYE1_1ZG86R564-1Qc9FjXfTLc2yrg_4brc1ADy8WiXbIw3WOxlMtoGL0yQL7UkgWFt2c'
  },
  {
    id: 'wild_bounty_showdown',
    title: 'Wild Bounty Showdown',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtVRKu0XKDd3vbqzbDp7keQ2Yaf1dToPPttAcbhQpsQAJFjnhMzPTLNL1goEO71M1Z5b7ZmG-XE6joVRKjMgA-vvXxda_xLkrSpTd9BvczZWBbAWCsPKKIucOdjDe9byLuPttmUZnTe4OQ4zW03qa5WrLPpMPfGyUrqDAOHxj8pI2YX-XFfw6BuAoyYeMzp2CA_R7f0hs8akZ06T5H44FTtiR2S4zeGhnbojaU7u8RAXJRasrfnWlpR8GgBKmWN7k-cJLvUrc_fH4'
  },
  {
    id: 'super_elements',
    title: 'Super Elements',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCG1pRk1780-3aS_ak0A4nERvsGykQNbFLWDTJw503j6QmuoqZ4wOAeWu9OM428gHqQ4Jh04AfRj8hJoBh3j7vIppMTKyyGjKVTwNuqrCYgfTE-5BjLdKGFGw75XcxyNRJXqVS4ejqY8rPrPYaPi2ng5Akv6wtN__xUMQqk31Vtiz1ZR5O-ukEs7gn0ogZ7dNjTZw-HCuEsKCpl1VW1YHKcUBmk_wwjs_lCQbLy5JJTa_mI1VQhuhc8bjuM68fY9c4UhTLj7ABpmYs'
  },
  {
    id: 'boxing_king',
    title: 'Boxing King',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtjhR1CpSvnrYXGQcCEIF_fC8F3dHxRaxu8ouF7m-cY-6JOxpIYvxdr05OvvTKKEca1hq4Fnp94fnzJU0u6tCvGlt0IbqIGmThL-cwJybFnJ7fJPGapJRrgxv8NGUnVcEPf6SyCIfClNhDtqF25o1RM5rTlzzNyAZj5cNfPqdJfTntfxTNJW1J1Tei_8ALSKaZVPH9zVLAvJQw_1s8vY1HfEhctGLGJbke7d742V2p1IPo2NECZi6OffsiVadcf_6b2Ak6CO2STHA'
  },
  {
    id: 'crazy_time',
    title: 'Crazy Time',
    category: 'hot',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCpNVpSYDX2KiQhE4SxEu7NP9KWodU1BD0UsdgP6SUeglveVbI1pSKWT1wlL6XJruojiA4gl2dXMxqrbWWivAgs7xKfsXevn4vIkSSG29JuOANvkPwvbtts5NPeV07KlRLXWT6iwKdGvXbi0jUfB8vShloqeXn5DoPLwYWrVJqizoS9tMpglkzBYnMKx25ChsbLGS70PO4pyirQ3tYH7K9Bn1rqTEY70Qv7Qbs1PJACGqSotyd63Rv5aFzma1LrhLdK_CvIDasMdTw'
  }
];

export const LIVE_GAMES: Game[] = [
  {
    id: 'evolution',
    title: 'Evolution Gaming',
    category: 'live',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLu728iz9K3_E4h7uWkkUZMyMy_9yyLTLKlofJHzKJ8QhY-ZIvxtWWF3Y9AqkmU1N2f8yR8bquyPVw1TszsfHeH5NUfVJUa6V93arfFTxlRujhVEUA679q8a-iINMU5SCguGT_SS5zs6HyaJhHhqY7lck8VlBQZaJzQxBcoVpmH9NDljzMtN6QZV_Q3Qmd2bGtuDxCo7YWzJGzLJ1KHi3hpA6yrjq61INy8Dm8ypQMNcWlvQkXuGVTDPqg'
  },
  {
    id: 'playtech',
    title: 'Playtech',
    category: 'live',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLvEYlXI4MhjYw4dP6I-BTR0lpTRDUjf44-heAZvoOL59bamthVq1CGiBn-FObXwv33o6P_EewuQiSHQkmpeg232kPRn3kazpsMOqEKDIqKZ6zOIM6KwXUdK2Hkm4Avp3vTJ6LfeR_m012l61-7DJXBeYl8jde-LtY-D8AAqtSakG-BccO1WmjZKcZ7M3LKUiAuIG7_9E93bDvut-p8Sz3EzkE-tpJ-t4CJttZUtkRVjGohC9mBeYZzMMA'
  },
  {
    id: 'sexy_gaming',
    title: 'Sexy Gaming',
    category: 'live',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLufxnk4sfjtJytsqWU-FECFbwAtUoboI2xeqozIyOQl8aDUFviiPSuDniDdbGo4rdn10TYuXNxZlb1j5X7RUi5us1mM0wKhhAMM91oguaRoCNH8U4Om4YzJw3UdunuXfXXl_BQd3lzo0qonMgcmwTbuTQ5fGt8Xtknbm4ASzM6dslml_GE9J8PdRNVE3tt0_SQhIApXouIy1oVz_qcuOgruo7xIND_2YzEFHm_aH_Kzlci5HJ83Km3JQrY'
  },
  {
    id: 'via_casino',
    title: 'Via Casino',
    category: 'live',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLsCV_jun8eLCZi-Upb8RGZsHOEfs_u1v83v32_bCpiC2SeGMpnfG9mwdzJKkcx_4A6MTDB4HBZWCqhSnh06JwOmiuPt_v82WcdKaRyAkujCaVJ-gw_nh3SM3tr2tGWOnvwZdJVmgHBX7zu9q_p1dl75n5BDi9Rj9iGU3ivcE24vrdP4Lk46ZNAiZ5Mg_oSRV4Lu2TJTExT5WiIO27HXorDjaN1DBy4ffwzulbe3q2XIC0I3pvprB0O7mAQ'
  },
  {
    id: '9wickets_sports',
    title: '9Wickets Sports',
    category: 'sports',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLs1WF4lDlj65pwZmbbwj0N3NYCSBGbG9_fzjExqa-18hMMxGhyfbS_JSUEwZtrnHN-PxJ1ROdCoZl0nt_HfBmIVmW0jSyq7VjsH6UamlsOK6W3gZgtJTi5oFk4jhKRk2-qhLX2erZJpllqe55zOprDMxtYE6TcRwy7zFbMEkCPogWOQ1WR5Bflmg-4BAqIkBSVENYuJRY8ZkykWz2OwscOOZUHug2t3IpF7IB9cqcZ6WUFnwlWNF8Rm9Mo'
  },
  {
    id: 'lucky_sports',
    title: 'Lucky Sports',
    category: 'sports',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLsdQ24j8DygWWh15b-uRa-zRVoabW0UsTk_B03SU3KS1gQBP5RNwnH4yewWHWidk7mspzsWKVfPSDMN2LWhdfnFcNZ5Jz8std1PPcwQk6BS2h4s9rJyrwiyctEtKZXdxF0xy7Zk7FXAGoCapUIkeb5-kbbsIkY33f78NFbDtXS4MCP_7Rk01dXC82__csGpXpk6mqTONsRTDuzO9hfwwt2god3XSW9EVGxVaQV1zLfEETBWUw7oL-USptg'
  },
  {
    id: 'fb_sports',
    title: 'FB Sports',
    category: 'sports',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLv57g9QgnUEne7-0gQ8nVbrhLP9B9ROFLEJeeAKqxMHvd8bwA3lekOTBiZBatkmw1mppcqIvsXD4YLvGwClzdZGhEp7u73UceL316ZwkKHo_rkYnjL50VVsl4lvljtFPFAT_U3D94DqfwR_LEzdHCFW8KJvuDRP9kafldjN60Kyusu2hrEyU17iA9xWJ-ta8eiJg1xroAEKFo8VULUzJrKulD64khIXjB5jJfzoQaYX0-PbysLwtqa5BLE'
  },
  {
    id: 'saba_sports',
    title: 'Saba Sports',
    category: 'sports',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLvQTv3-CTS2bOGF1wrJ0CSfM3LE7ej0iTP5o_8WOoKe9brEXdJszVf58pZmXKGGDXEH1QGEOXjROIlMs2VGfj2ONYrsBv9-qgOvgBuTNS2gyOsQ2qHt7rXR0jkVfHYKshEmUBnVE18ZI5Mjdq_LLbI3PLvmbg7fu_SpJ_8QrzoU4Fhn6TfDfMTFfBvPhzRj2bbZbhDHxfTpCdKf7amtEFNQuJblr0HKYh-1H_4d_kREOZGatZvlr7RKqu4'
  },
  {
    id: 'tcg_lottery',
    title: 'TCG Sea Lottery',
    category: 'live',
    image: 'https://lh3.googleusercontent.com/aida/AP1WRLvihZtYwX861uRy7eyxTWnouPXXAeNsEG4YlGXwESDA4abd8hZIpZCYalfHLTaGzlCaOsH-JN7xJ8W_XrtQzFaZK_-mS2rpPRW3zVwKLUhlvrozOecdBD-9VckeFyXIdUt8IPMVn4eZ6u_f3TAsFM9lBrfapFgg9Dx7mXjlBQDtpF0LoY_SVg1ZTW2AtyBeqBCqMniUWIoOjPzQjQ3tfU5XvXcFaDESdhaRaMicADU_5NI0nnAFzDBOgyw'
  }
];

export const LOBBY_GAMES: Game[] = [
  ...HOT_GAMES,
  {
    id: '9_wickets_champions',
    title: '9 Wickets Champions',
    category: 'sports',
    tag: 'Live Now',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWtDQbJeGOoo0sYNBv2vDvCu8Kz1iksZ7nM2jt2gHCbcyF-ZiacxM8qZy7G9XYvXow_2oNqrd4dCYRbYZt7ojCvYW21FJmk_tjGFfhUUFw-c6aADGLlUQE5ZZ-atqqXhe5AkscTx_RK8xO1mFl7zvRaoiTWa1fKM6UDm1KCQdzVSU3rIwhalRmsNDCnyJPHYEvDy5hw5B5eUK9d0zRzG_j_OmhcUARAsfFbSDOtgAzu5hzSaepwGJAiKVa7ZUPCyLRYWp-fIdULXk',
    featured: true
  },
  {
    id: 'diamond_slots',
    title: 'Diamond Slots',
    category: 'slots',
    tag: 'SLOTS',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB__waxO-dx37YFnRhwg8-gfA1lggtHXLOZ--u7-hp4UlCUCcC87CxhDuWmGAIg9m-hZ0JBMzU2CM-XZzgd_glXIZeYxhtCWq3prF3QYj3FzjuvGKJc23aohrMg9nvRU7B-cgUFXDCThUoG7laMV-akna4ZRr7MQuJKUr6l_UoLrUk1f-_l-ozHikAjJruho1gS79x90-RWi2y2qSMeDOim2_2UyAHzkDOPqM0d_IpnyrYAF919GQa15XG3rRim03aABR2cG8zLIS4'
  },
  {
    id: 'playtech_lobby',
    title: 'Playtech',
    category: 'live',
    tag: 'LIVE CASINO',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWJfk7O1gzTpj8no89pasQo2NhcHqsIG52w0oRF9y03Z4JNvhfWGkwzk_t5KVl9_lqxmKXuAQUP9d-kK-l1xarQDAK_zphMTYSZsc62v-q0AnBkrRfxkpYcaXSJ4AMK9UECnAhs-z0WhX2OPuPqXUOE5p9YPD0H3nsOgr--qqxqFCQslzbJwMhaBmrtWDQWl_oKqBQR7hjGar1mVfXDydzFvNZNzm7LB75zOiVB55Go1rsYK2P47PL8fL0uSseXyclJJmmjL-3CFQ'
  }
];

export const MOCK_WINNERS: Winner[] = [
  { id: '1', username: 'Player_22', amount: 450, game: 'Slots' },
  { id: '2', username: 'HighRoller', amount: 1200, game: 'Casino' },
  { id: '3', username: 'VIP_Member', amount: 85, game: 'Sports' },
  { id: '4', username: 'Karim_33', amount: 250, game: 'Aviator' },
  { id: '5', username: 'Sultana_Z', amount: 980, game: 'Super Ace' },
  { id: '6', username: 'DhakaKing', amount: 3500, game: 'Live Roulette' },
];
