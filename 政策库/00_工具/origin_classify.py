# -*- coding: utf-8 -*-
"""事件主体归属：国内 / 国外。

国外动态只放“事件主体在国外”的新闻。中国政策、国企、中国公司被外媒或
Robrief 转述时，主体仍在中国，必须回国内段（政策/行业），并以国内源为准。

判定顺序（国内优先，避免“中国公司 + 外媒报道”被误判成国外）：
  1. 标题/摘要里出现中国机构、中国公司、中国城市 → 国内；
  2. 出现明确的国外公司/机构 → 国外；
  3. 都没有 → 用信源默认值（region: 国外 → 国外，其余 → 国内）。
"""
from __future__ import annotations

import re

DOMESTIC = "国内"
FOREIGN = "国外"

# 中国政府机构 / 地方 / 园区 / 行业组织
DOMESTIC_INSTITUTIONS = [
    "国务院", "中共中央", "工信部", "工业和信息化部", "商务部", "海关总署",
    "科技部", "科学技术部", "发改委", "国家发展改革委", "市场监管总局",
    "国家市场监督管理总局", "中央网信办", "国家网信办", "国家数据局",
    "国家标准委", "国家知识产权局", "人社部", "财政部", "教育部", "卫健委",
    "交通运输部", "住建部", "农业农村部", "生态环境部", "药监局", "医保局",
    "中科院", "中国电子学会", "中国机器人产业联盟",
    "国家地方共建人形机器人创新中心",
    "上海市", "北京市", "深圳市", "杭州市", "广州市", "苏州市",
    "广东省", "浙江省", "江苏省", "中关村", "张江", "临港", "徐汇",
    "杨浦", "浦东", "漕河泾",
]
# 中国公司/品牌（中文名）：标题常用公司名做主词
DOMESTIC_COMPANIES = [
    "宇树", "智元", "优必选", "逐际动力", "银河通用", "星海图", "自变量",
    "它石智航", "光象科技", "傅利叶", "云深处", "松延动力", "加速进化",
    "众擎", "开普勒", "灵初智能", "千寻智能", "跨维智能", "非夕", "越疆",
    "埃斯顿", "优艾智合", "斯坦德", "极智嘉", "梅卡曼德", "因时机器人",
    "强脑科技", "傲意", "他山科技", "帕西尼", "奥比中光", "灵巧智能",
    "速腾聚创", "禾赛", "大晓", "小鹏", "小米", "华为", "比亚迪",
    "宁德时代", "中石油", "昆仑制造", "京东", "美团", "顺丰", "阿里",
    "腾讯", "百度", "字节跳动", "新石器", "九识",
    # 外媒转述时常用英文名/机构名，缺了这些会被判成国外主体
    "蚂蚁集团", "蚂蚁", "物原科技", "上交系", "上海交大", "云鲸",
    "光象", "逐际",
    # 2026-12-03：地平线（HoloBrain/HoloMotion）、千诀科技（PoliAct）被外媒报道时
    # 常用中文公司名，缺失会把中国公司错判成国外主体、混进「每日国外动态」。
    "地平线", "千诀",
    # 2026-12-08：Robrief 中文把这几家写成“上海温宇瓦力 / 零差云控 / 维泛”，
    # 标题里没有“市”也没有“中国”，只靠城市词命中不了，补公司名与外媒常用英文名。
    "温宇瓦力", "零差云控", "维泛", "上汽", "五菱", "高仙", "擎朗", "普渡",
    "云迹", "节卡", "珞石", "艾利特", "新松", "汇川", "绿的谐波", "三花智控",
    # 2026-12-09：海柔创新（Hai Robotics）是深圳仓储机器人公司，标题只写
    # “海柔创新 HaiPick Climb”，缺关键词会被信源默认判成国外主体。
    "海柔创新", "海柔",
    # 2026-12-10：零次方（上海）的融资与开源消息由 RoboHot 转述，标题里既没有
    # 城市也没有“中国”，缺关键词会被判成国外主体、混进「每日国外动态」。
    "零次方",
    # 2026-12-11：文远知行（WeRide，广州）的 GENESIS 2.0 由 TechNode 报道，
    # 中文名不在表里、英文名也没收，会被判成国外主体、混进「每日国外动态」。
    "文远知行",
]
# 中国城市/园区：标题常写“上海温宇瓦力”“深圳机器人公司”，不一定带“市”。
# 判定顺序放在国外实体之后：特斯拉上海工厂、英伟达上海实验室仍算国外主体。
DOMESTIC_CITIES = [
    "上海", "北京", "深圳", "杭州", "广州", "苏州", "南京", "成都", "武汉",
    "合肥", "无锡", "东莞", "佛山", "宁波", "青岛", "西安", "天津", "重庆",
    "长沙", "厦门", "珠海", "常州", "昆山", "中关村", "张江", "临港",
    "徐汇", "杨浦", "浦东", "漕河泾",
]
# 中国相关的通用词（中文 + 英文）
DOMESTIC_GENERIC = [
    "中国", "我国", "国内", "全国",
    "china", "chinese", "beijing", "shanghai", "shenzhen", "hangzhou",
    "guangdong", "zhejiang", "jiangsu",
    # 中国公司的常用英文名
    "unitree", "agibot", "ubtech", "limx", "galbot", "xpeng", "xiaomi", "robosense",
    "hesai", "ubt", "senseTime", "ubtrobot",
    "youibot", "rhos", "tensorworld", "tensororbit", "omnimind", "faraday future", "ffr",
    "sunrising", "narwal", "ant group", "guangxiang", "nanyang technological",
    # 外媒常用英文名
    "geek+", "weifan", "sgmw", "hai robotics",
    # 2026-12-10：普渡在 The Robot Daily 用英文标题（Pudu / PUDU D9），
    # 中文名“普渡”已在公司表里，补英文名，避免外媒报道被判成国外主体。
    "pudu",
    # 2026-12-11：地平线（Horizon Robotics）与文远知行（WeRide）被 TechNode
    # 用英文名报道，中文名表命中不了，补英文名，避免被判成国外主体。
    "horizon robotics", "weride",
]
# 国外公司 / 机构：只在没有中国主体信号时才用
FOREIGN_ENTITIES = [
    "lg electronics", "lg", "samsung", "三星", "hyundai", "现代汽车", "kia",
    "起亚", "tesla", "特斯拉", "optimus", "figure ai", "figure",
    "boston dynamics", "波士顿动力", "1x technologies", "1x", "agility robotics",
    "apptronik", "neura robotics", "physical intelligence", "toyota", "丰田",
    "honda", "本田", "sony", "索尼", "kawasaki", "川崎", "fanuc", "发那科",
    "yaskawa", "安川", "abb", "kuka", "库卡", "universal robots", "优傲",
    "doosan", "斗山", "rainbow robotics", "robotis", "pal robotics", "sereact",
    "nuro", "waymo", "massrobotics", "nvidia",
    "英伟达", "qualcomm", "高通", "lotte", "乐天", "dexory", "sanctuary ai",
    "amazon", "aws", "google", "deepmind", "microsoft", "openai",
]


def _alias_hit(text: str, alias: str) -> bool:
    """中文按包含，英文按单词边界（lg 不会命中 algorithm）。"""
    alias = alias.lower()
    if re.search(r"[\u4e00-\u9fff]", alias):
        return alias in text
    return re.search(rf"(?<![a-z0-9]){re.escape(alias)}(?![a-z0-9])", text) is not None


def _any_hit(text: str, words) -> bool:
    return any(_alias_hit(text, word) for word in words)


def classify_origin(title: str, summary: str = "", source_region: str = DOMESTIC) -> str:
    """返回 国内 / 国外。国内信号优先，其次国外实体，最后信源默认。"""
    title_text = str(title or "").lower()
    text = f"{title_text} {str(summary or '')[:240]}".lower()
    if _any_hit(text, DOMESTIC_INSTITUTIONS):
        return DOMESTIC
    if _any_hit(text, DOMESTIC_COMPANIES):
        return DOMESTIC
    # 标题主词就是外国公司、标题里又没有中国主体信号：按国外主体处理。
    # 否则摘要里一句“韩国版对中国的追赶”（LG/三星那类）会把国外新闻判成国内。
    if _any_hit(title_text, FOREIGN_ENTITIES) and not (
        _any_hit(title_text, DOMESTIC_GENERIC) or _any_hit(title_text, DOMESTIC_CITIES)
    ):
        return FOREIGN
    if _any_hit(text, DOMESTIC_GENERIC):
        return DOMESTIC
    if _any_hit(text, FOREIGN_ENTITIES):
        return FOREIGN
    # 城市兜底放在国外实体之后：先认“英伟达/特斯拉/微软”这类主体，再认地点。
    if _any_hit(text, DOMESTIC_CITIES):
        return DOMESTIC
    return FOREIGN if str(source_region or "") == FOREIGN else DOMESTIC


def origin_from_source(source_region: str) -> str:
    return FOREIGN if str(source_region or "") == FOREIGN else DOMESTIC